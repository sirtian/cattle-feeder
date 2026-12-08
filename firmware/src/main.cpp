// P10-A 投料车控制器固件入口
// 任务划分：controlTask（20 Hz，核心 1）负责 IO/称重/安全/投料；commTask（核心 0）负责网络/HMI/日志。
#include <Arduino.h>

#include "ads1256.h"
#include "board_io.h"
#include "config.h"
#include "feeding.h"
#include "hmi.h"
#include "net.h"
#include "safety.h"
#include "scale.h"
#include "sc16is752.h"
#include "sd_log.h"
#include "state.h"
#include "vfd_bus.h"

SysState g_state;

namespace {

constexpr uint8_t HMI_BTN_START = 1;
constexpr uint8_t HMI_BTN_STOP = 2;
constexpr uint8_t HMI_BTN_DOOR_UP = 3;
constexpr uint8_t HMI_BTN_DOOR_DOWN = 4;
constexpr uint8_t HMI_BTN_RESET = 5;
constexpr uint8_t HMI_BTN_ENABLE = 6;

volatile bool g_wdtLevel = false;
uint32_t g_lastKick = 0;
uint32_t g_lastLog = 0;
uint32_t g_lastTelemetry = 0;
uint32_t g_lastBus = 0;
uint32_t g_driveCmdMs = 0;
bool g_driveActive = false;

void stopDrive() {
  if (g_driveActive) {
    g_vfd.drive(0.0f, 0.0f);
    g_driveActive = false;
  }
  g_state.driveLeftPct = 0.0f;
  g_state.driveRightPct = 0.0f;
}

void applyRemote(const RemoteCmd& c, uint32_t now) {
  switch (c.type) {
    case CmdType::STOP:
      g_feeding.abort();
      g_vfd.stopAll();
      stopDrive();
      g_io.setRelay(pin::DoBit::CHAIN, false);
      g_io.setRelay(pin::DoBit::SIDE_BELT, false);
      g_io.setRelay(pin::DoBit::AUGER, false);
      g_io.setRelay(pin::DoBit::BEACON, false);
      g_net.publishEvent("warn", "remote stop");
      break;

    case CmdType::RESET:
      g_safety.requestReset(now);
      break;

    case CmdType::DRIVE:
      if (g_safety.motionAllowed() && !g_feeding.busy()) {
        g_vfd.drive(c.l, c.r);
        g_driveActive = (c.l != 0.0f || c.r != 0.0f);
        g_driveCmdMs = now;
        g_state.driveLeftPct = c.l;
        g_state.driveRightPct = c.r;
      }
      break;

    case CmdType::DOOR_UP:
      if (g_safety.motionAllowed()) g_io.doorUp();
      break;
    case CmdType::DOOR_DOWN:
      if (g_safety.motionAllowed()) g_io.doorDown();
      break;
    case CmdType::DOOR_STOP:
      g_io.doorStop();
      break;

    case CmdType::FEED:
      if (c.station >= 0) {
        Recipe r = g_feeding.recipe(uint8_t(c.station));
        if (c.rough > 0) r.roughKg = c.rough;
        if (c.fine > 0) r.fineKg = c.fine;
        g_feeding.setRecipe(uint8_t(c.station), r);
        g_net.publishEvent("info", g_feeding.startStation(uint8_t(c.station)) ? "feed start"
                                                                           : "feed reject");
      }
      break;

    case CmdType::ENABLE:
      if (g_safety.motionAllowed()) g_io.setRelay(pin::DoBit::RUN_ENABLE, c.on);
      break;
    case CmdType::CHAIN:
      if (g_safety.motionAllowed()) g_io.setRelay(pin::DoBit::CHAIN, c.on);
      break;
    case CmdType::SIDE:
      if (g_safety.motionAllowed()) g_io.setRelay(pin::DoBit::SIDE_BELT, c.on);
      break;
    case CmdType::AUGER:
      if (g_safety.motionAllowed()) g_io.setRelay(pin::DoBit::AUGER, c.on);
      break;
    case CmdType::BRAKE:
      if (g_safety.motionAllowed()) g_io.brakeRelease(c.on);
      break;
    case CmdType::MANUAL:
      g_state.mode = c.on ? 1 : 0;
      break;
    case CmdType::CAL_TARE:
      g_scaleRough.tare();
      g_scaleFine.tare();
      g_net.publishEvent("info", "tare done");
      break;
    case CmdType::CAL_SPAN:
      if (c.spanKg > 0) g_scaleRough.calibrate(c.spanKg);
      g_net.publishEvent("info", "cal span done");
      break;
    default:
      break;
  }
}

void handleHmi(uint32_t now) {
  const uint8_t t = g_hmi.lastTouch();
  if (t == 0) return;
  g_hmi.clearTouch();
  RemoteCmd c;
  c.rxMs = now;
  switch (t) {
    case HMI_BTN_START: c.type = CmdType::FEED; c.station = 0; break;
    case HMI_BTN_STOP: c.type = CmdType::STOP; break;
    case HMI_BTN_DOOR_UP: c.type = CmdType::DOOR_UP; break;
    case HMI_BTN_DOOR_DOWN: c.type = CmdType::DOOR_DOWN; break;
    case HMI_BTN_RESET: c.type = CmdType::RESET; break;
    case HMI_BTN_ENABLE: c.type = CmdType::ENABLE; c.on = true; break;
    default: return;
  }
  applyRemote(c, now);
}

void controlTask(void*) {
  uint32_t last = millis();
  uint8_t scaleToggle = 0;
  for (;;) {
    const uint32_t now = millis();

    g_io.update(now);
    g_safety.update(now);

    // 两个称重通道交替采样（各约 10 Hz）
    if (scaleToggle == 0) g_scaleRough.update(); else g_scaleFine.update();
    scaleToggle ^= 1;

    // 母线检测每 2 s（会占用 ADC，放在控制任务内避免 SPI 竞争）
    if (now - g_lastBus > 2000) {
      g_lastBus = now;
      g_state.bus24V = g_scaleRough.readBusVoltage(cfg::ADS_MUX_24V, cfg::DIV_24V);
      g_state.bus48V = g_scaleRough.readBusVoltage(cfg::ADS_MUX_48V, cfg::DIV_48V);
    }

    // 远程指令
    RemoteCmd c;
    while (g_net.takeCommand(c)) applyRemote(c, now);

    // 驾驶 deadman：超时未收到 drive 指令即停车
    if (g_driveActive && now - g_driveCmdMs > cfg::DRIVE_DEADMAN_MS) stopDrive();

    g_feeding.update(now);

    // 状态快照
    g_state.roughKg = g_scaleRough.kg();
    g_state.fineKg = g_scaleFine.kg();
    g_state.weightStable = g_scaleRough.stable() && g_scaleFine.stable();
    g_state.estopOk = g_io.estopOk();
    g_state.bumpOk = g_io.bumpOk();
    g_state.docked = g_io.docked();
    g_state.manualMode = g_io.manualMode();
    g_state.binFull = g_io.binFull();
    g_state.tilt = g_io.tiltAlarm();
    g_state.brakeReleased = g_io.brakeReleased();
    g_state.chainOn = g_io.relay(pin::DoBit::CHAIN);
    g_state.sideOn = g_io.relay(pin::DoBit::SIDE_BELT);
    g_state.augerOn = g_io.relay(pin::DoBit::AUGER);
    g_state.doorCurrentA = g_io.doorCurrentA();
    g_state.doorMoving = g_io.doorMoving();
    g_state.faults = g_safety.faults();
    g_state.latched = g_safety.latched();
    g_state.station = g_feeding.station();
    g_state.uptimeS = now / 1000;
    g_state.freeHeap = ESP.getFreeHeap();

    // 外部看门狗喂狗（约 10 Hz 翻转）
    if (now - g_lastKick >= cfg::WDT_KICK_MS) {
      g_lastKick = now;
      g_wdtLevel = !g_wdtLevel;
      digitalWrite(pin::WDT_KICK, g_wdtLevel ? HIGH : LOW);
    }

    // 固定 20 Hz
    last += cfg::CONTROL_PERIOD_MS;
    const uint32_t now2 = millis();
    if (int32_t(now2 - last) < 0) {
      vTaskDelay(pdMS_TO_TICKS(last - now2));
    } else {
      last = now2;  // 超时则重置节拍
    }
  }
}

void commTask(void*) {
  for (;;) {
    const uint32_t now = millis();

    g_net.loop();
    g_hmi.poll();
    handleHmi(now);

    if (now - g_lastTelemetry >= cfg::TELEMETRY_MS) {
      g_lastTelemetry = now;
      g_state.wifiOk = g_net.wifiOk();
      g_state.mqttOk = g_net.mqttOk();
      g_net.publishState(g_state, g_feeding.stateName());
    }

    if (now - g_lastLog >= cfg::LOG_MS) {
      g_lastLog = now;
      g_log.logState(g_state);
    }

    // 本地屏：重量与状态
    static uint32_t lastHmi = 0;
    if (now - lastHmi > 500) {
      lastHmi = now;
      g_hmi.setValue("n_rough", int32_t(g_state.roughKg * 10));
      g_hmi.setValue("n_fine", int32_t(g_state.fineKg * 10));
      g_hmi.setText("t_state", g_feeding.stateName());
      g_hmi.setValue("n_fault", int32_t(g_state.faults));
    }

    vTaskDelay(pdMS_TO_TICKS(10));
  }
}

}  // namespace

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.printf("\nP10-A feeder fw %s\n", cfg::FW_VERSION);

  g_io.begin();
  g_safety.begin(&g_io);

  if (!g_ads.begin()) Serial.println("[ads] not found");
  g_scaleRough.begin();
  g_scaleFine.begin();

  g_vfd.begin();
  g_sc16.begin();
  g_hmi.begin();
  g_log.begin();
  g_feeding.begin();
  g_net.begin();

  g_state.mode = 0;
  xTaskCreatePinnedToCore(controlTask, "control", 8192, nullptr, 5, nullptr, 1);
  xTaskCreatePinnedToCore(commTask, "comm", 8192, nullptr, 3, nullptr, 0);
}

void loop() { vTaskDelay(pdMS_TO_TICKS(1000)); }

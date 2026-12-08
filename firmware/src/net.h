// Wi-Fi / MQTT / OTA：远程遥测与控制指令
#pragma once

#include <Arduino.h>

#include "state.h"

enum class CmdType : uint8_t {
  NONE = 0,
  STOP,
  RESET,
  DRIVE,
  DOOR_UP,
  DOOR_DOWN,
  DOOR_STOP,
  FEED,
  ENABLE,
  CHAIN,
  SIDE,
  AUGER,
  BRAKE,
  MANUAL,
  CAL_TARE,
  CAL_SPAN,
};

struct RemoteCmd {
  CmdType type = CmdType::NONE;
  float l = 0.0f;
  float r = 0.0f;
  int station = -1;
  float rough = -1.0f;
  float fine = -1.0f;
  bool on = false;
  float spanKg = 0.0f;   // CAL_SPAN 用
  uint32_t rxMs = 0;
};

class Net {
 public:
  void begin();
  void loop();

  bool wifiOk() const { return wifiOk_; }
  bool mqttOk() const { return mqttOk_; }
  uint32_t lastCmdAgeMs() const;

  bool takeCommand(RemoteCmd& out);
  void publishState(const SysState& st, const char* feedState);
  void publishEvent(const char* level, const char* msg);

 private:
  bool ensureWifi();
  bool ensureMqtt();
  static void mqttCallback(char* topic, uint8_t* payload, unsigned int len);

  bool wifiOk_ = false;
  bool mqttOk_ = false;
  uint32_t lastWifiTry_ = 0;
  uint32_t lastMqttTry_ = 0;
  uint32_t lastCmdMs_ = 0;
};

extern Net g_net;

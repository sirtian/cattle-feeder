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
};

struct RemoteCmd {
  CmdType type = CmdType::NONE;
  float l = 0.0f;
  float r = 0.0f;
  int station = -1;
  float roughS = -1.0f;  // 粗料上料时长（秒）
  float fineS = -1.0f;   // 精料上料时长（秒）
  bool on = false;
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

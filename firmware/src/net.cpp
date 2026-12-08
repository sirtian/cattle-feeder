#include "net.h"

#include <ArduinoJson.h>
#include <ArduinoOTA.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>

#include "config.h"

namespace {
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);
QueueHandle_t cmdQueue = nullptr;
char topicState[64];
char topicCmd[64];
char topicEvent[64];
uint32_t cmdSeq = 0;
}  // namespace

Net g_net;

void Net::begin() {
  cmdQueue = xQueueCreate(8, sizeof(RemoteCmd));
  snprintf(topicState, sizeof(topicState), "cattle/%s/state", cfg::DEVICE_ID);
  snprintf(topicCmd, sizeof(topicCmd), "cattle/%s/cmd", cfg::DEVICE_ID);
  snprintf(topicEvent, sizeof(topicEvent), "cattle/%s/event", cfg::DEVICE_ID);

  WiFi.mode(WIFI_STA);
  WiFi.setHostname(cfg::DEVICE_ID);
  ensureWifi();

  mqtt.setServer(cfg::MQTT_HOST, cfg::MQTT_PORT);
  mqtt.setCallback(&Net::mqttCallback);
  mqtt.setBufferSize(1024);

  ArduinoOTA.setHostname(cfg::OTA_HOSTNAME);
  ArduinoOTA.onStart([]() { Serial.println("[ota] start"); });
  ArduinoOTA.onEnd([]() { Serial.println("[ota] end"); });
  ArduinoOTA.onError([](ota_error_t e) { Serial.printf("[ota] error %u\n", e); });
  ArduinoOTA.begin();
}

bool Net::ensureWifi() {
  if (WiFi.status() == WL_CONNECTED) { wifiOk_ = true; return true; }
  wifiOk_ = false;
  const uint32_t now = millis();
  if (now - lastWifiTry_ < 5000) return false;
  lastWifiTry_ = now;
  Serial.printf("[net] wifi connect %s\n", cfg::WIFI_SSID);
  WiFi.begin(cfg::WIFI_SSID, cfg::WIFI_PASS);
  return false;
}

bool Net::ensureMqtt() {
  if (mqtt.connected()) { mqttOk_ = true; return true; }
  mqttOk_ = false;
  if (WiFi.status() != WL_CONNECTED) return false;
  const uint32_t now = millis();
  if (now - lastMqttTry_ < 5000) return false;
  lastMqttTry_ = now;
  Serial.printf("[net] mqtt connect %s\n", cfg::MQTT_HOST);
  bool ok;
  if (strlen(cfg::MQTT_USER) > 0) {
    ok = mqtt.connect(cfg::DEVICE_ID, cfg::MQTT_USER, cfg::MQTT_PASS);
  } else {
    ok = mqtt.connect(cfg::DEVICE_ID);
  }
  if (ok) {
    mqtt.subscribe(topicCmd);
    mqtt.publish(topicEvent, "{\"level\":\"info\",\"msg\":\"online\"}");
  }
  return ok;
}

void Net::loop() {
  ensureWifi();
  ensureMqtt();
  if (mqtt.connected()) mqtt.loop();
  ArduinoOTA.handle();
}

uint32_t Net::lastCmdAgeMs() const {
  return lastCmdMs_ == 0 ? 0xFFFFFFFFu : (millis() - lastCmdMs_);
}

bool Net::takeCommand(RemoteCmd& out) {
  if (!cmdQueue) return false;
  return xQueueReceive(cmdQueue, &out, 0) == pdTRUE;
}

void Net::mqttCallback(char* topic, uint8_t* payload, unsigned int len) {
  // 回调在 mqtt.loop() 所在任务（通信任务）中执行
  JsonDocument doc;
  const DeserializationError err = deserializeJson(doc, payload, len);
  if (err) return;

  RemoteCmd c;
  c.rxMs = millis();
  const char* cmd = doc["cmd"] | "";
  if (strcmp(cmd, "stop") == 0) c.type = CmdType::STOP;
  else if (strcmp(cmd, "reset") == 0) c.type = CmdType::RESET;
  else if (strcmp(cmd, "drive") == 0) {
    c.type = CmdType::DRIVE;
    c.l = doc["l"] | 0.0f;
    c.r = doc["r"] | 0.0f;
  } else if (strcmp(cmd, "door") == 0) {
    const char* a = doc["action"] | "";
    if (strcmp(a, "up") == 0) c.type = CmdType::DOOR_UP;
    else if (strcmp(a, "down") == 0) c.type = CmdType::DOOR_DOWN;
    else c.type = CmdType::DOOR_STOP;
  } else if (strcmp(cmd, "feed") == 0) {
    c.type = CmdType::FEED;
    c.station = doc["station"] | -1;
    c.rough = doc["rough"] | -1.0f;
    c.fine = doc["fine"] | -1.0f;
  } else if (strcmp(cmd, "enable") == 0) { c.type = CmdType::ENABLE; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "chain") == 0) { c.type = CmdType::CHAIN; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "side") == 0) { c.type = CmdType::SIDE; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "auger") == 0) { c.type = CmdType::AUGER; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "brake") == 0) { c.type = CmdType::BRAKE; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "manual") == 0) { c.type = CmdType::MANUAL; c.on = doc["on"] | false; }
  else if (strcmp(cmd, "tare") == 0) { c.type = CmdType::CAL_TARE; }
  else if (strcmp(cmd, "cal_span") == 0) { c.type = CmdType::CAL_SPAN; c.spanKg = doc["kg"] | 0.0f; }
  else return;

  c.rxMs = millis();
  ++cmdSeq;
  if (c.type == CmdType::DRIVE) g_net.lastCmdMs_ = c.rxMs;
  if (cmdQueue) xQueueSend(cmdQueue, &c, 0);
}

void Net::publishState(const SysState& st, const char* feedState) {
  if (!mqtt.connected()) return;
  JsonDocument doc;
  doc["dev"] = cfg::DEVICE_ID;
  doc["fw"] = cfg::FW_VERSION;
  doc["up"] = st.uptimeS;
  doc["mode"] = st.mode;
  doc["station"] = st.station;
  doc["feed"] = feedState;
  doc["rough"] = st.roughKg;
  doc["fine"] = st.fineKg;
  doc["targetR"] = st.targetRoughKg;
  doc["targetF"] = st.targetFineKg;
  doc["bus24"] = st.bus24V;
  doc["bus48"] = st.bus48V;
  doc["faults"] = st.faults;
  doc["latched"] = st.latched;
  doc["driveL"] = st.driveLeftPct;
  doc["driveR"] = st.driveRightPct;
  doc["wifi"] = st.wifiOk;
  doc["mqtt"] = st.mqttOk;
  doc["rssi"] = WiFi.RSSI();
  doc["heap"] = ESP.getFreeHeap();

  char buf[768];
  const size_t n = serializeJson(doc, buf, sizeof(buf));
  mqtt.publish(topicState, reinterpret_cast<const uint8_t*>(buf), n);
}

void Net::publishEvent(const char* level, const char* msg) {
  if (!mqtt.connected()) return;
  JsonDocument doc;
  doc["dev"] = cfg::DEVICE_ID;
  doc["level"] = level;
  doc["msg"] = msg;
  char buf[256];
  const size_t n = serializeJson(doc, buf, sizeof(buf));
  mqtt.publish(topicEvent, reinterpret_cast<const uint8_t*>(buf), n);
}

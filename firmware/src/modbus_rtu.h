// 最小 Modbus RTU 主站（功能码 0x03/0x06）
#pragma once

#include <Arduino.h>

class ModbusRtu {
 public:
  void begin(HardwareSerial& port, uint32_t baud, int rxPin, int txPin);
  bool readHolding(uint8_t addr, uint16_t reg, uint16_t count, uint16_t* out,
                   uint32_t timeoutMs = 80);
  bool writeSingle(uint8_t addr, uint16_t reg, uint16_t value, uint32_t timeoutMs = 80);

  uint32_t okCount() const { return ok_; }
  uint32_t errCount() const { return err_; }

 private:
  static uint16_t crc16(const uint8_t* buf, uint16_t len);
  void flushInput();
  bool transact(const uint8_t* req, uint8_t reqLen, uint8_t* resp, uint8_t respLen,
                uint32_t timeoutMs);

  HardwareSerial* port_ = nullptr;
  uint32_t ok_ = 0;
  uint32_t err_ = 0;
};

extern ModbusRtu g_modbus;

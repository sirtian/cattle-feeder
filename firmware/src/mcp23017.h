// MCP23017 16 位 IO 扩展（I2C）
#pragma once

#include <Arduino.h>
#include <Wire.h>

class Mcp23017 {
 public:
  explicit Mcp23017(uint8_t addr) : addr_(addr) {}

  bool begin();
  bool present() const { return present_; }

  // port: 0=A, 1=B
  bool writePort(uint8_t port, uint8_t val);
  uint8_t readPort(uint8_t port);
  bool setDirection(uint8_t port, uint8_t dir);   // 1=输入
  bool setPullups(uint8_t port, uint8_t mask);    // 1=上拉
  uint8_t lastOutput(uint8_t port) const { return out_[port]; }

 private:
  bool writeReg(uint8_t reg, uint8_t val);
  uint8_t readReg(uint8_t reg);

  uint8_t addr_;
  bool present_ = false;
  uint8_t out_[2] = {0, 0};
};

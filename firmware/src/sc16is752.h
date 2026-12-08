// SC16IS752 双通道 UART（I2C）：BMS / 充电机
#pragma once

#include <Arduino.h>

class Sc16is752 {
 public:
  enum Channel : uint8_t { A = 0, B = 1 };

  bool begin(uint8_t addr = 0x4D, uint32_t baud = 115200, uint32_t crystalHz = 14745600);
  bool present() const { return present_; }

  bool write(Channel ch, const uint8_t* data, size_t len);
  int available(Channel ch);
  int read(Channel ch);

 private:
  bool writeReg(Channel ch, uint8_t reg, uint8_t val);
  uint8_t readReg(Channel ch, uint8_t reg);

  uint8_t addr_ = 0x4D;
  bool present_ = false;
};

extern Sc16is752 g_sc16;

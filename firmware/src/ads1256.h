// ADS1256 24 位 ADC 驱动（SPI2，忙等 DRDY）
#pragma once

#include <Arduino.h>
#include <SPI.h>

#include "board_pins.h"

class Ads1256 {
 public:
  bool begin();
  // 设置差分通道（MUX 高 4 位=正端，低 4 位=负端）
  void setMux(uint8_t mux);
  void setPga(uint8_t pgaCode);  // 0..6 → 1..64
  void setDataRate(uint8_t drate);
  void selfCalibrate();
  // 单次读取（等待 DRDY），返回 24 位有符号码；失败返回 INT32_MIN
  int32_t read();
  // 连续读取 n 次求平均，丢弃前 2 次
  int32_t readAverage(uint8_t n);
  bool present() const { return ok_; }

  int32_t lastRaw() const { return lastRaw_; }
  uint32_t errorCount() const { return errors_; }

 private:
  void csLow() { digitalWrite(pin::ADS_CS, LOW); }
  void csHigh() { digitalWrite(pin::ADS_CS, HIGH); }
  void sendCmd(uint8_t cmd);
  void writeReg(uint8_t reg, uint8_t val);
  uint8_t readReg(uint8_t reg);
  bool waitDrdy(uint32_t timeoutMs);
  uint8_t transfer(uint8_t v) { return SPI.transfer(v); }

  bool ok_ = false;
  int32_t lastRaw_ = 0;
  uint32_t errors_ = 0;
  uint8_t drate_ = 0;
};

extern Ads1256 g_ads;

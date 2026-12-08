// 称重通道：ADS1256 采样 + 中值/EMA 滤波 + 两点标定
#pragma once

#include <Arduino.h>

#include "ads1256.h"

class Scale {
 public:
  Scale(const char* name, uint8_t mux, float defaultKgPerCode);

  bool begin();
  // 由控制任务周期调用（20 Hz）
  void update();

  float kg() const { return kg_; }
  int32_t raw() const { return rawAvg_; }
  bool stable() const { return stable_; }
  bool valid() const { return valid_; }
  const char* name() const { return name_; }

  // 空载校零：取当前平均原始码为 0 kg
  void tare();
  // 单点标定：当前载荷为 knownKg，与 raw0 组成两点直线
  void calibrate(float knownKg);
  void resetCalibration(float defaultKgPerCode);

  // 母线检测（非称重通道），返回电压
  float readBusVoltage(uint8_t mux, float divider);

 private:
  int32_t sampleOnce();

  const char* name_;
  uint8_t mux_;
  float defaultKgPerCode_;
  float kgPerCode_;
  int32_t rawZero_ = 0;
  int32_t rawSpan_ = 0;    // 标定点原始码
  float kgSpan_ = 0.0f;    // 标定点载荷

  int32_t rawLast_ = 0;
  int32_t rawAvg_ = 0;
  float kg_ = 0.0f;
  float ema_ = 0.0f;
  bool stable_ = false;
  bool valid_ = false;
  uint32_t stableSince_ = 0;
  float lastFiltered_ = 0.0f;
};

extern Scale g_scaleRough;  // 粗料（车体 3 点，3×150 kg）
extern Scale g_scaleFine;   // 精料（3×50 kg）

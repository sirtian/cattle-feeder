#include "scale.h"

#include <algorithm>
#include <math.h>

#include "config.h"

Scale g_scaleRough("rough", cfg::ADS_MUX_ROUGH, cfg::ROUGH_KG_PER_CODE);
Scale g_scaleFine("fine", cfg::ADS_MUX_FINE, cfg::FINE_KG_PER_CODE);

Scale::Scale(const char* name, uint8_t mux, float defaultKgPerCode)
    : name_(name), mux_(mux), defaultKgPerCode_(defaultKgPerCode), kgPerCode_(defaultKgPerCode) {}

bool Scale::begin() {
  kgPerCode_ = defaultKgPerCode_;
  rawZero_ = 0;
  rawSpan_ = 0;
  kgSpan_ = 0.0f;
  valid_ = g_ads.present();
  return valid_;
}

int32_t Scale::sampleOnce() {
  g_ads.setMux(mux_);
  delay(3);  // 通道切换稳定（100 SPS ≈ 10 ms/样本）
  return g_ads.read();
}

void Scale::update() {
  const int32_t r = sampleOnce();
  if (r == INT32_MIN) {
    valid_ = false;
    return;
  }
  valid_ = true;
  rawLast_ = r;
  rawAvg_ = (rawAvg_ == 0) ? r : int32_t((int64_t(rawAvg_) * 3 + r) / 4);

  // 两点标定；未标定时使用默认 kg/code 与零点
  float kg;
  if (rawSpan_ != 0 && rawZero_ != 0 && kgSpan_ > 0.0f) {
    kg = float(int64_t(r) - rawZero_) * (kgSpan_ / float(int64_t(rawSpan_) - rawZero_));
  } else {
    kg = float(int64_t(r) - rawZero_) * kgPerCode_;
  }

  // EMA
  ema_ = (ema_ == 0.0f) ? kg : (cfg::WEIGHT_FILTER_ALPHA * kg + (1.0f - cfg::WEIGHT_FILTER_ALPHA) * ema_);
  kg_ = ema_;

  // 静止判据：变化率小于阈值并持续
  if (fabsf(kg_ - lastFiltered_) < cfg::WEIGHT_STABLE_KG) {
    if (stableSince_ == 0) stableSince_ = millis();
    stable_ = (millis() - stableSince_ >= cfg::WEIGHT_STABLE_MS);
  } else {
    stableSince_ = 0;
    stable_ = false;
  }
  lastFiltered_ = kg_;
}

void Scale::tare() {
  g_ads.setMux(mux_);
  delay(3);
  const int32_t r = g_ads.readAverage(10);
  if (r == INT32_MIN) return;
  rawZero_ = r;
  rawSpan_ = 0;
  kgSpan_ = 0.0f;
  ema_ = 0.0f;
  kg_ = 0.0f;
}

void Scale::calibrate(float knownKg) {
  g_ads.setMux(mux_);
  delay(3);
  const int32_t r = g_ads.readAverage(10);
  if (r == INT32_MIN || knownKg <= 0.0f) return;
  rawSpan_ = r;
  kgSpan_ = knownKg;
}

void Scale::resetCalibration(float defaultKgPerCode) {
  kgPerCode_ = defaultKgPerCode;
  rawZero_ = 0;
  rawSpan_ = 0;
  kgSpan_ = 0.0f;
}

float Scale::readBusVoltage(uint8_t mux, float divider) {
  g_ads.setMux(mux);
  delay(3);
  const int32_t r = g_ads.read();
  if (r == INT32_MIN) return NAN;
  const float vin = float(r) * cfg::ADS_LSB_VOLT;
  return vin * divider;
}

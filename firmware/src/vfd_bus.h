// 5 台变频器（链板/侧带/绞龙/左行走/右行走）Modbus 控制
#pragma once

#include <Arduino.h>

#include "config.h"

enum class Drive : uint8_t { CHAIN = 0, SIDE = 1, AUGER = 2, LEFT = 3, RIGHT = 4 };

class VfdBus {
 public:
  void begin();
  // enabled: 运行命令；percent: 0..100
  bool setRun(Drive d, bool enabled);
  bool setSpeed(Drive d, float percent);
  bool runAt(Drive d, float percent);
  bool stop(Drive d);
  void stopAll();
  bool readStatus(Drive d, uint16_t& status);

  // 行走：左右速度百分比（负值=反转，视变频器配置）
  bool drive(float leftPct, float rightPct);

  uint32_t errorCount() const { return errors_; }

 private:
  const cfg::VfdMap& map(Drive d) const;
  uint32_t errors_ = 0;
};

extern VfdBus g_vfd;

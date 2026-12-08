// 安全逻辑：故障锁存、安全停机、复位
#pragma once

#include <Arduino.h>

#include "board_io.h"

namespace fault {
enum : uint32_t {
  NONE        = 0,
  ESTOP       = 1u << 0,
  BUMP        = 1u << 1,
  DRIVER      = 1u << 2,
  TILT        = 1u << 3,
  DOOR        = 1u << 4,
  BIN_FULL    = 1u << 5,
  LINK_LOSS   = 1u << 6,
  LOGIC       = 1u << 7,
  OVERLOAD    = 1u << 8,
};
}  // namespace fault

class Safety {
 public:
  void begin(BoardIO* io);
  void update(uint32_t nowMs);

  // 外部（通信/称重）上报的软故障
  void setLinkOk(bool ok) { linkOk_ = ok; }
  void raise(uint32_t code);
  void clearSoftFaults();

  // 远程/本地复位：原因消失后保持 1 s 生效
  bool requestReset(uint32_t nowMs);
  bool latched() const { return latched_; }
  uint32_t faults() const { return faults_; }
  bool motionAllowed() const;

  const char* faultName(uint32_t code) const;

 private:
  BoardIO* io_ = nullptr;
  uint32_t faults_ = 0;
  uint32_t softFaults_ = 0;
  bool latched_ = false;
  bool linkOk_ = true;
  uint32_t resetSince_ = 0;
  bool resetRequested_ = false;
};

extern Safety g_safety;

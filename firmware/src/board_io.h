// 板级 IO：DI 去抖、继电器输出、门 H 桥与限位/堵转
#pragma once

#include <Arduino.h>

#include "board_pins.h"
#include "mcp23017.h"

class BoardIO {
 public:
  bool begin();

  // 20 Hz 调用
  void update(uint32_t nowMs);

  // ---- DI ----
  bool estopOk() const { return estopOk_; }          // 急停回路正常（NC）
  bool bumpOk() const { return bumpOk_; }            // 防撞条正常（NC）
  bool doorUpper() const { return doorUpper_; }      // 门上极限
  bool doorLower() const { return doorLower_; }      // 门下极限
  bool docked() const { return docked_; }            // 充电到位（NO）
  bool manualMode() const { return manualMode_; }    // 手动/自动（NO）
  bool alarm(pin::DiExt b) const { return ext_[uint8_t(b)]; }
  bool anyDriverAlarm() const;
  bool binFull() const { return ext_[uint8_t(pin::DiExt::BIN_FULL)]; }
  bool tiltAlarm() const { return ext_[uint8_t(pin::DiExt::TILT_ALARM)]; }
  uint8_t extRaw() const { return extRaw_; }

  // ---- DO ----
  void setRelay(pin::DoBit b, bool on);
  bool relay(pin::DoBit b) const;
  uint8_t relayMask() const { return outMask_; }
  void allOff();                       // 全部释放，抱闸抱住
  void brakeRelease(bool release);     // true=释放（行车），false=抱闸
  bool brakeReleased() const { return relay(pin::DoBit::BRAKE); }

  // ---- 门 ----
  void doorUp();
  void doorDown();
  void doorStop();
  bool doorMoving() const { return doorMoving_; }
  bool doorStalled() const { return doorStalled_; }
  void clearDoorStall() { doorStalled_ = false; }
  float doorCurrentA() const { return doorCurrentA_; }

 private:
  struct Deb {
    bool stable = false;
    bool raw = false;
    uint32_t tChange = 0;
  };
  bool debounce(Deb& d, bool raw, uint32_t now, uint32_t ms = 30);

  Mcp23017 mcp_{pin::MCP_ADDR_MAIN};
  Mcp23017 aux_{pin::MCP_ADDR_AUX};

  bool estopOk_ = false;
  bool bumpOk_ = false;
  bool doorUpper_ = false;
  bool doorLower_ = false;
  bool docked_ = false;
  bool manualMode_ = false;
  bool ext_[8] = {false};
  uint8_t extRaw_ = 0xFF;

  Deb debEstop_, debBump_, debUp_, debDown_, debDock_, debManual_;

  uint8_t outMask_ = 0;
  bool doorMoving_ = false;
  bool doorStalled_ = false;
  bool doorUpCmd_ = false;
  uint32_t doorStartMs_ = 0;
  float doorCurrentA_ = 0.0f;
};

extern BoardIO g_io;

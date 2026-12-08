#include "safety.h"

#include "config.h"

Safety g_safety;

void Safety::begin(BoardIO* io) {
  io_ = io;
  faults_ = 0;
  softFaults_ = 0;
  latched_ = false;
}

void Safety::raise(uint32_t code) { softFaults_ |= code; }

void Safety::clearSoftFaults() { softFaults_ = 0; }

void Safety::update(uint32_t now) {
  if (!io_) return;
  uint32_t f = softFaults_;

  if (!io_->estopOk()) f |= fault::ESTOP;
  if (!io_->bumpOk()) f |= fault::BUMP;
  if (io_->anyDriverAlarm()) f |= fault::DRIVER;
  if (io_->tiltAlarm()) f |= fault::TILT;
  if (io_->doorStalled()) f |= fault::DOOR;
  if (io_->binFull()) f |= fault::BIN_FULL;
  if (!linkOk_) f |= fault::LINK_LOSS;

  if (f != 0) {
    if (!latched_) {
      latched_ = true;
      faults_ = f;
      io_->allOff();          // 全部输出释放：链板/侧带/绞龙停，抱闸抱住
      io_->setRelay(pin::DoBit::BEACON, true);
    } else {
      faults_ |= f;
    }
    resetSince_ = 0;  // 故障期间不累计复位保持时间
    return;
  }

  // 无故障时等待显式复位（远程/本地）
  if (latched_ && resetRequested_) {
    if (resetSince_ == 0) {
      resetSince_ = now;
    } else if (now - resetSince_ >= cfg::FAULT_RESET_HOLD_MS) {
      latched_ = false;
      faults_ = 0;
      resetRequested_ = false;
      resetSince_ = 0;
      io_->setRelay(pin::DoBit::BEACON, false);
    }
  }
}

bool Safety::requestReset(uint32_t now) {
  // 触发复位判定：原因消失 → update() 在保持 1 s 后清除
  clearSoftFaults();
  if (io_) io_->clearDoorStall();
  resetRequested_ = true;
  resetSince_ = now;
  return true;
}

bool Safety::motionAllowed() const {
  if (latched_ || !io_) return false;
  return io_->estopOk() && io_->bumpOk() && !io_->tiltAlarm() && !io_->anyDriverAlarm();
}

const char* Safety::faultName(uint32_t code) const {
  switch (code) {
    case fault::ESTOP: return "estop";
    case fault::BUMP: return "bump";
    case fault::DRIVER: return "driver";
    case fault::TILT: return "tilt";
    case fault::DOOR: return "door";
    case fault::BIN_FULL: return "bin_full";
    case fault::LINK_LOSS: return "link_loss";
    case fault::LOGIC: return "logic";
    case fault::OVERLOAD: return "overload";
    default: return "none";
  }
}

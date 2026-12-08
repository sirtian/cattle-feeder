#include "vfd_bus.h"

#include "board_pins.h"
#include "modbus_rtu.h"

VfdBus g_vfd;

namespace {
constexpr uint16_t RUN_ON = 1;
constexpr uint16_t RUN_OFF = 0;
// 速度给定：0–100% 映射到 0–1000（0.1% 分辨率），按变频器手册调整
constexpr uint16_t SPEED_SCALE = 10;
}  // namespace

void VfdBus::begin() {
  g_modbus.begin(Serial2, 115200, pin::RS485_RX, pin::RS485_TX);
}

const cfg::VfdMap& VfdBus::map(Drive d) const {
  switch (d) {
    case Drive::CHAIN: return cfg::VFD_CHAIN;
    case Drive::SIDE: return cfg::VFD_SIDE;
    case Drive::AUGER: return cfg::VFD_AUGER;
    case Drive::LEFT: return cfg::VFD_LEFT;
    case Drive::RIGHT: return cfg::VFD_RIGHT;
  }
  return cfg::VFD_CHAIN;
}

bool VfdBus::setRun(Drive d, bool enabled) {
  const bool ok = g_modbus.writeSingle(map(d).addr, map(d).reg_run, enabled ? RUN_ON : RUN_OFF);
  if (!ok) ++errors_;
  return ok;
}

bool VfdBus::setSpeed(Drive d, float percent) {
  if (percent < 0) percent = 0;
  if (percent > 100) percent = 100;
  const uint16_t v = uint16_t(percent * SPEED_SCALE);
  const bool ok = g_modbus.writeSingle(map(d).addr, map(d).reg_speed, v);
  if (!ok) ++errors_;
  return ok;
}

bool VfdBus::runAt(Drive d, float percent) {
  return setSpeed(d, percent) && setRun(d, true);
}

bool VfdBus::stop(Drive d) { return setRun(d, false); }

void VfdBus::stopAll() {
  for (uint8_t i = 0; i < cfg::MAX_DRIVES; ++i) stop(Drive(i));
}

bool VfdBus::readStatus(Drive d, uint16_t& status) {
  uint16_t v = 0;
  if (!g_modbus.readHolding(map(d).addr, map(d).reg_status, 1, &v)) { ++errors_; return false; }
  status = v;
  return true;
}

bool VfdBus::drive(float leftPct, float rightPct) {
  return setSpeed(Drive::LEFT, leftPct) && setSpeed(Drive::RIGHT, rightPct) &&
         setRun(Drive::LEFT, leftPct != 0.0f) && setRun(Drive::RIGHT, rightPct != 0.0f);
}

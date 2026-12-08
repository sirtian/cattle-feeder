#include "board_io.h"

#include <math.h>

#include "config.h"

BoardIO g_io;

namespace {
// NC（常闭）输入：回路正常时读到 LOW；NO（常开）输入：动作时读到 HIGH
constexpr int NC_SAFE = LOW;
constexpr int NO_ACTIVE = HIGH;
}  // namespace

bool BoardIO::begin() {
  pinMode(pin::DI_ESTOP, INPUT_PULLUP);
  pinMode(pin::DI_BUMP, INPUT_PULLUP);
  pinMode(pin::DI_DOOR_UP_LIMIT, INPUT_PULLUP);
  pinMode(pin::DI_DOOR_DOWN_LIMIT, INPUT_PULLUP);
  pinMode(pin::DI_CHARGE_DOCK, INPUT_PULLUP);
  pinMode(pin::DI_MANUAL_MODE, INPUT_PULLUP);

  pinMode(pin::WDT_KICK, OUTPUT);
  digitalWrite(pin::WDT_KICK, LOW);

  Wire.begin(pin::I2C_SDA, pin::I2C_SCL, 400000);
  mcp_.begin();
  aux_.begin();  // 可选，不存在时 present()==false

  // 主片：A 口输入（DI7-DI14），B 口输出（继电器）
  mcp_.setDirection(0, 0xFF);
  mcp_.setPullups(0, 0xFF);
  mcp_.setDirection(1, 0x00);
  mcp_.writePort(1, 0x00);
  outMask_ = 0;

  // 初次采样
  update(millis());
  return mcp_.present();
}

bool BoardIO::debounce(Deb& d, bool raw, uint32_t now, uint32_t ms) {
  if (raw != d.raw) {
    d.raw = raw;
    d.tChange = now;
  } else if (raw != d.stable && (now - d.tChange) >= ms) {
    d.stable = raw;
  }
  return d.stable;
}

void BoardIO::update(uint32_t now) {
  const bool e = debounce(debEstop_, digitalRead(pin::DI_ESTOP) == NC_SAFE, now);
  const bool b = debounce(debBump_, digitalRead(pin::DI_BUMP) == NC_SAFE, now);
  const bool u = debounce(debUp_, digitalRead(pin::DI_DOOR_UP_LIMIT) == NC_SAFE, now);
  const bool dn = debounce(debDown_, digitalRead(pin::DI_DOOR_DOWN_LIMIT) == NC_SAFE, now);
  const bool dock = debounce(debDock_, digitalRead(pin::DI_CHARGE_DOCK) == NO_ACTIVE, now);
  const bool man = debounce(debManual_, digitalRead(pin::DI_MANUAL_MODE) == NO_ACTIVE, now);

  estopOk_ = e;
  bumpOk_ = b;
  doorUpper_ = u;
  doorLower_ = dn;
  docked_ = dock;
  manualMode_ = man;

  uint8_t raw = 0;
  if (mcp_.present()) raw = mcp_.readPort(0);
  extRaw_ = raw;
  for (int i = 0; i < 8; ++i) ext_[i] = (raw >> i) & 0x01;

  // 门 H 桥电流（GPIO1/2，ADC1）
  const float vl = analogReadMilliVolts(pin::ADC_DOOR_CURR_L) / 1000.0f;
  const float vr = analogReadMilliVolts(pin::ADC_DOOR_CURR_R) / 1000.0f;
  doorCurrentA_ = fmaxf(vl, vr) / cfg::DOOR_CURR_ADC_V_PER_A;

  // 门运行监控：限位停止、超时、堵转
  if (doorMoving_) {
    const bool up = doorUpCmd_;
    if ((up && doorUpper_) || (!up && doorLower_)) {
      doorStop();
    } else if (now - doorStartMs_ > cfg::DOOR_MOVE_TIMEOUT_MS) {
      doorStalled_ = true;
      doorStop();
    } else if (doorCurrentA_ > cfg::DOOR_CURR_STALL_A) {
      doorStalled_ = true;
      doorStop();
    }
  }
}

bool BoardIO::anyDriverAlarm() const {
  return ext_[uint8_t(pin::DiExt::CHAIN_ALARM)] || ext_[uint8_t(pin::DiExt::SIDE_ALARM)] ||
         ext_[uint8_t(pin::DiExt::AUGER_ALARM)] || ext_[uint8_t(pin::DiExt::LEFT_ALARM)] ||
         ext_[uint8_t(pin::DiExt::RIGHT_ALARM)];
}

void BoardIO::setRelay(pin::DoBit b, bool on) {
  const uint8_t bit = uint8_t(b);
  // 基本联锁：门上下不能同时；未使能时禁止作业输出
  if (on && b == pin::DoBit::DOOR_UP) outMask_ &= ~(1u << uint8_t(pin::DoBit::DOOR_DOWN));
  if (on && b == pin::DoBit::DOOR_DOWN) outMask_ &= ~(1u << uint8_t(pin::DoBit::DOOR_UP));

  const bool runEn = (outMask_ >> uint8_t(pin::DoBit::RUN_ENABLE)) & 0x01;
  if (on && !runEn && b != pin::DoBit::RUN_ENABLE && b != pin::DoBit::BRAKE &&
      b != pin::DoBit::BEACON) {
    return;  // 未上使能不允许启动作业输出
  }

  if (on) outMask_ |= (1u << bit); else outMask_ &= ~(1u << bit);
  mcp_.writePort(1, outMask_);
}

bool BoardIO::relay(pin::DoBit b) const { return (outMask_ >> uint8_t(b)) & 0x01; }

void BoardIO::allOff() {
  outMask_ = 0;
  mcp_.writePort(1, 0x00);
  doorMoving_ = false;
}

void BoardIO::brakeRelease(bool release) { setRelay(pin::DoBit::BRAKE, release); }

void BoardIO::doorUp() {
  if (!doorUpper_ && !doorMoving_) {
    doorStop();
    doorUpCmd_ = true;
    doorStartMs_ = millis();
    doorMoving_ = true;
    setRelay(pin::DoBit::DOOR_DOWN, false);
    setRelay(pin::DoBit::DOOR_UP, true);
  }
}

void BoardIO::doorDown() {
  if (!doorLower_ && !doorMoving_) {
    doorStop();
    doorUpCmd_ = false;
    doorStartMs_ = millis();
    doorMoving_ = true;
    setRelay(pin::DoBit::DOOR_UP, false);
    setRelay(pin::DoBit::DOOR_DOWN, true);
  }
}

void BoardIO::doorStop() {
  outMask_ &= ~((1u << uint8_t(pin::DoBit::DOOR_UP)) | (1u << uint8_t(pin::DoBit::DOOR_DOWN)));
  mcp_.writePort(1, outMask_);
  doorMoving_ = false;
}

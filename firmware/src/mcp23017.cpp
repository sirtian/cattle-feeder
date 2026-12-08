#include "mcp23017.h"

namespace {
constexpr uint8_t REG_IODIR = 0x00;
constexpr uint8_t REG_GPPU  = 0x0C;
constexpr uint8_t REG_GPIO  = 0x12;
constexpr uint8_t REG_OLAT  = 0x14;
}  // namespace

bool Mcp23017::begin() {
  Wire.beginTransmission(addr_);
  if (Wire.endTransmission() != 0) {
    present_ = false;
    return false;
  }
  present_ = true;
  // 全部输出低（继电器全部释放），再配置方向
  writePort(0, 0x00);
  writePort(1, 0x00);
  return true;
}

bool Mcp23017::writeReg(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(addr_);
  Wire.write(reg);
  Wire.write(val);
  return Wire.endTransmission() == 0;
}

uint8_t Mcp23017::readReg(uint8_t reg) {
  Wire.beginTransmission(addr_);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return 0xFF;
  if (Wire.requestFrom(int(addr_), 1) != 1) return 0xFF;
  return Wire.read();
}

bool Mcp23017::writePort(uint8_t port, uint8_t val) {
  if (port > 1) return false;
  out_[port] = val;
  return writeReg(REG_OLAT + port, val);
}

uint8_t Mcp23017::readPort(uint8_t port) { return readReg(REG_GPIO + (port & 1)); }

bool Mcp23017::setDirection(uint8_t port, uint8_t dir) { return writeReg(REG_IODIR + (port & 1), dir); }

bool Mcp23017::setPullups(uint8_t port, uint8_t mask) { return writeReg(REG_GPPU + (port & 1), mask); }

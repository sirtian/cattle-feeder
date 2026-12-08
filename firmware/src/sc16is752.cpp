#include "sc16is752.h"

#include <Wire.h>

Sc16is752 g_sc16;

namespace {
constexpr uint8_t REG_RHR = 0x00;
constexpr uint8_t REG_IER = 0x01;
constexpr uint8_t REG_FCR = 0x02;
constexpr uint8_t REG_LCR = 0x03;
constexpr uint8_t REG_LSR = 0x05;
constexpr uint8_t REG_RXLVL = 0x09;
}  // namespace

bool Sc16is752::writeReg(Channel ch, uint8_t reg, uint8_t val) {
  Wire.beginTransmission(addr_);
  Wire.write(uint8_t((ch == B ? 0x80 : 0x00) | (reg & 0x7F)));
  Wire.write(val);
  return Wire.endTransmission() == 0;
}

uint8_t Sc16is752::readReg(Channel ch, uint8_t reg) {
  Wire.beginTransmission(addr_);
  Wire.write(uint8_t((ch == B ? 0x80 : 0x00) | (reg & 0x7F)));
  if (Wire.endTransmission(false) != 0) return 0xFF;
  if (Wire.requestFrom(int(addr_), 1) != 1) return 0xFF;
  return Wire.read();
}

bool Sc16is752::begin(uint8_t addr, uint32_t baud, uint32_t crystalHz) {
  addr_ = addr;
  Wire.beginTransmission(addr_);
  if (Wire.endTransmission() != 0) {
    present_ = false;
    return false;
  }
  present_ = true;

  const uint32_t divisor = crystalHz / (16u * baud);
  for (Channel ch : {A, B}) {
    writeReg(ch, REG_LCR, 0x80);  // DLAB=1
    writeReg(ch, 0x00, uint8_t(divisor & 0xFF));         // DLL
    writeReg(ch, 0x01, uint8_t((divisor >> 8) & 0xFF));  // DLM
    writeReg(ch, REG_LCR, 0x03);  // 8N1, DLAB=0
    writeReg(ch, REG_FCR, 0x07);  // FIFO 使能 + 清空
    writeReg(ch, REG_IER, 0x00);
  }
  return true;
}

bool Sc16is752::write(Channel ch, const uint8_t* data, size_t len) {
  for (size_t i = 0; i < len; ++i) {
    if (!writeReg(ch, REG_RHR, data[i])) return false;  // THR 与 RHR 同地址
  }
  return true;
}

int Sc16is752::available(Channel ch) {
  const uint8_t lvl = readReg(ch, REG_RXLVL);
  return (lvl == 0xFF) ? 0 : int(lvl);
}

int Sc16is752::read(Channel ch) {
  if (available(ch) <= 0) return -1;
  return int(readReg(ch, REG_RHR));
}

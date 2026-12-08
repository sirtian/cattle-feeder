#include "modbus_rtu.h"

ModbusRtu g_modbus;

void ModbusRtu::begin(HardwareSerial& port, uint32_t baud, int rxPin, int txPin) {
  port_ = &port;
  port_->begin(baud, SERIAL_8N1, rxPin, txPin);
  port_->setTimeout(20);
  delay(10);
}

uint16_t ModbusRtu::crc16(const uint8_t* buf, uint16_t len) {
  uint16_t crc = 0xFFFF;
  for (uint16_t i = 0; i < len; ++i) {
    crc ^= buf[i];
    for (uint8_t b = 0; b < 8; ++b) {
      if (crc & 0x01) crc = (crc >> 1) ^ 0xA001; else crc >>= 1;
    }
  }
  return crc;
}

void ModbusRtu::flushInput() {
  while (port_ && port_->available()) port_->read();
}

bool ModbusRtu::transact(const uint8_t* req, uint8_t reqLen, uint8_t* resp, uint8_t respLen,
                         uint32_t timeoutMs) {
  if (!port_) return false;
  flushInput();
  port_->write(req, reqLen);
  port_->flush();

  const uint32_t t0 = millis();
  uint8_t idx = 0;
  while (millis() - t0 < timeoutMs) {
    while (port_->available()) {
      const int c = port_->read();
      if (c < 0) break;
      if (idx < respLen) resp[idx++] = uint8_t(c);
      else idx = respLen + 1;  // 超长
    }
    if (idx >= respLen) break;
    delay(1);
  }
  if (idx != respLen) { ++err_; return false; }
  const uint16_t crc = crc16(resp, respLen - 2);
  if (resp[respLen - 2] != (crc & 0xFF) || resp[respLen - 1] != (crc >> 8)) {
    ++err_;
    return false;
  }
  ++ok_;
  return true;
}

bool ModbusRtu::readHolding(uint8_t addr, uint16_t reg, uint16_t count, uint16_t* out,
                            uint32_t timeoutMs) {
  if (count == 0 || count > 16) return false;
  uint8_t req[8] = {addr, 0x03, uint8_t(reg >> 8), uint8_t(reg & 0xFF),
                    uint8_t(count >> 8), uint8_t(count & 0xFF), 0, 0};
  const uint16_t crc = crc16(req, 6);
  req[6] = crc & 0xFF;
  req[7] = crc >> 8;

  uint8_t resp[5 + 2 * 16 + 2];
  const uint8_t respLen = uint8_t(5 + 2 * count);
  if (!transact(req, 8, resp, respLen, timeoutMs)) return false;
  if (resp[0] != addr || resp[1] != 0x03 || resp[2] != 2 * count) { ++err_; return false; }
  for (uint16_t i = 0; i < count; ++i) out[i] = (uint16_t(resp[3 + 2 * i]) << 8) | resp[4 + 2 * i];
  return true;
}

bool ModbusRtu::writeSingle(uint8_t addr, uint16_t reg, uint16_t value, uint32_t timeoutMs) {
  uint8_t req[8] = {addr, 0x06, uint8_t(reg >> 8), uint8_t(reg & 0xFF),
                    uint8_t(value >> 8), uint8_t(value & 0xFF), 0, 0};
  const uint16_t crc = crc16(req, 6);
  req[6] = crc & 0xFF;
  req[7] = crc >> 8;
  uint8_t resp[8];
  return transact(req, 8, resp, 8, timeoutMs);
}

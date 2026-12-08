#include "ads1256.h"

#include "config.h"

namespace {
constexpr uint8_t CMD_WAKEUP = 0x00;
constexpr uint8_t CMD_RDATA  = 0x01;
constexpr uint8_t CMD_RDATAC = 0x03;
constexpr uint8_t CMD_SDATAC = 0x0F;
constexpr uint8_t CMD_RREG   = 0x10;
constexpr uint8_t CMD_WREG   = 0x50;
constexpr uint8_t CMD_SELFCAL= 0xF0;
constexpr uint8_t CMD_SYNC   = 0xFC;
constexpr uint8_t CMD_RESET  = 0xFE;

constexpr uint8_t REG_STATUS = 0x00;
constexpr uint8_t REG_MUX    = 0x01;
constexpr uint8_t REG_ADCON  = 0x02;
constexpr uint8_t REG_DRATE  = 0x03;
}  // namespace

Ads1256 g_ads;

bool Ads1256::begin() {
  pinMode(pin::ADS_CS, OUTPUT);
  digitalWrite(pin::ADS_CS, HIGH);
  pinMode(pin::ADS_DRDY, INPUT);

  SPI.begin(pin::SPI_SCK, pin::SPI_MISO, pin::SPI_MOSI, pin::ADS_CS);
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  SPI.endTransaction();

  // 硬件复位（RST 由 10k 上拉，这里只用命令复位）
  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(CMD_RESET);
  SPI.endTransaction();
  csHigh();
  delay(5);

  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(CMD_SDATAC);  // 停止连续读取，允许寄存器访问
  SPI.endTransaction();
  csHigh();
  delay(1);

  // 基本配置：MSB 优先、缓冲关闭、PGA
  const uint8_t pgaCode = 6;  // PGA=64
  writeReg(REG_STATUS, 0x00);
  writeReg(REG_ADCON, pgaCode & 0x07);
  writeReg(REG_MUX, cfg::ADS_MUX_ROUGH);
  setDataRate(cfg::ADS_DRATE);

  // 自校准
  selfCalibrate();

  ok_ = (readReg(REG_STATUS) != 0xFF);
  return ok_;
}

void Ads1256::sendCmd(uint8_t cmd) {
  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(cmd);
  SPI.endTransaction();
  csHigh();
}

void Ads1256::writeReg(uint8_t reg, uint8_t val) {
  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(CMD_WREG | (reg & 0x0F));
  transfer(0x00);  // count-1
  transfer(val);
  SPI.endTransaction();
  csHigh();
}

uint8_t Ads1256::readReg(uint8_t reg) {
  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(CMD_RREG | (reg & 0x0F));
  transfer(0x00);
  const uint8_t v = transfer(0xFF);
  SPI.endTransaction();
  csHigh();
  return v;
}

void Ads1256::setMux(uint8_t mux) { writeReg(REG_MUX, mux); }

void Ads1256::setPga(uint8_t pgaCode) {
  const uint8_t cur = readReg(REG_ADCON);
  writeReg(REG_ADCON, (cur & 0xF8) | (pgaCode & 0x07));
}

void Ads1256::setDataRate(uint8_t drate) {
  drate_ = drate;
  writeReg(REG_DRATE, drate);
}

void Ads1256::selfCalibrate() {
  sendCmd(CMD_SELFCAL);
  delay(100);
}

bool Ads1256::waitDrdy(uint32_t timeoutMs) {
  const uint32_t t0 = millis();
  while (digitalRead(pin::ADS_DRDY) == HIGH) {
    if (millis() - t0 > timeoutMs) return false;
    delayMicroseconds(50);
  }
  return true;
}

int32_t Ads1256::read() {
  if (!waitDrdy(50)) {
    ++errors_;
    return INT32_MIN;
  }
  csLow();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE1));
  transfer(CMD_RDATA);
  const uint8_t b0 = transfer(0xFF);
  const uint8_t b1 = transfer(0xFF);
  const uint8_t b2 = transfer(0xFF);
  SPI.endTransaction();
  csHigh();

  int32_t v = (int32_t(b0) << 16) | (int32_t(b1) << 8) | int32_t(b2);
  if (v & 0x00800000) v |= 0xFF000000;  // 符号扩展
  lastRaw_ = v;
  return v;
}

int32_t Ads1256::readAverage(uint8_t n) {
  if (n == 0) n = 1;
  int64_t sum = 0;
  uint8_t used = 0;
  for (uint8_t i = 0; i < n + 2; ++i) {
    const int32_t v = read();
    if (v == INT32_MIN) continue;
    if (i >= 2) { sum += v; ++used; }
  }
  if (used == 0) return INT32_MIN;
  return int32_t(sum / used);
}

// SD 卡日志（SPI 共用，CS=GPIO14）与离线遥测缓存
#pragma once

#include <Arduino.h>
#include <FS.h>

#include "state.h"

class SdLog {
 public:
  bool begin();
  bool ok() const { return ok_; }

  void logState(const SysState& st);
  void logEvent(const char* event);
  void logFeed(uint8_t station, uint32_t roughMs, uint32_t fineMs, const char* result);
  void flush();

  uint32_t lines() const { return lines_; }

 private:
  bool openDay();
  void writeLine(const char* line);

  bool ok_ = false;
  File file_;
  uint32_t dayKey_ = 0;
  uint32_t lines_ = 0;
  uint32_t lastFlush_ = 0;
};

extern SdLog g_log;

#include "sd_log.h"

#include <SD.h>
#include <SPI.h>
#include <RTClib.h>

#include "board_pins.h"

SdLog g_log;

namespace {
RTC_DS3231 rtc;
bool rtcOk = false;

void nowString(char* out, size_t n) {
  if (rtcOk) {
    const DateTime t = rtc.now();
    snprintf(out, n, "%04d-%02d-%02d %02d:%02d:%02d", t.year(), t.month(), t.day(), t.hour(),
             t.minute(), t.second());
  } else {
    const uint32_t s = millis() / 1000;
    snprintf(out, n, "T+%lus", (unsigned long)s);
  }
}
}  // namespace

bool SdLog::begin() {
  rtcOk = rtc.begin();
  ok_ = SD.begin(pin::SD_CS, SPI, 4000000);
  if (!ok_) return false;
  SD.mkdir("/logs");
  openDay();
  return ok_;
}

bool SdLog::openDay() {
  char path[32];
  if (rtcOk) {
    const DateTime t = rtc.now();
    dayKey_ = t.year() * 10000 + t.month() * 100 + t.day();
    snprintf(path, sizeof(path), "/logs/%04d%02d%02d.csv", t.year(), t.month(), t.day());
  } else {
    dayKey_ = millis() / 86400000UL;
    snprintf(path, sizeof(path), "/logs/boot%lu.csv", (unsigned long)dayKey_);
  }
  if (file_) file_.close();
  const bool isNew = !SD.exists(path);
  file_ = SD.open(path, FILE_APPEND);
  if (!file_) { ok_ = false; return false; }
  if (isNew) {
    file_.println("time,event,mode,station,state,target_rough_s,target_fine_s,"
                  "done_rough_s,done_fine_s,faults,drive_l,drive_r");
  }
  return true;
}

void SdLog::writeLine(const char* line) {
  if (!ok_ || !file_) return;
  file_.println(line);
  ++lines_;
  if (millis() - lastFlush_ > 5000) {
    file_.flush();
    lastFlush_ = millis();
  }
}

void SdLog::logState(const SysState& st) {
  if (!ok_) return;
  char ts[24];
  nowString(ts, sizeof(ts));
  char line[200];
  snprintf(line, sizeof(line), "%s,state,%u,%u,%u,%.1f,%.1f,%.1f,%.1f,0x%08lX,%.0f,%.0f",
           ts, st.mode, st.station, st.feedState, st.targetRoughMs / 1000.0f,
           st.targetFineMs / 1000.0f, st.doneRoughMs / 1000.0f, st.doneFineMs / 1000.0f,
           (unsigned long)st.faults, st.driveLeftPct, st.driveRightPct);
  writeLine(line);
}

void SdLog::logEvent(const char* event) {
  if (!ok_) return;
  char ts[24];
  nowString(ts, sizeof(ts));
  char line[120];
  snprintf(line, sizeof(line), "%s,%s", ts, event);
  writeLine(line);
}

void SdLog::logFeed(uint8_t station, uint32_t roughMs, uint32_t fineMs, const char* result) {
  if (!ok_) return;
  char ts[24];
  nowString(ts, sizeof(ts));
  char line[140];
  snprintf(line, sizeof(line), "%s,feed,%u,%.1f,%.1f,%s", ts, station, roughMs / 1000.0f,
           fineMs / 1000.0f, result);
  writeLine(line);
}

void SdLog::flush() {
  if (file_) file_.flush();
}

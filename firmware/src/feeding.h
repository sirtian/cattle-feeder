// 单站投料状态机（失重法：粗料侧卸门 + 精料绞龙）
#pragma once

#include <Arduino.h>

#include "config.h"

enum class FeedState : uint8_t {
  IDLE = 0,
  PRECHECK,
  DOOR_OPEN,
  ROUGH_FEED,
  ROUGH_SETTLE,
  FINE_FEED,
  DOOR_CLOSE,
  CLEAN,
  DONE,
  ABORT,
};

struct Recipe {
  float roughKg = cfg::DEFAULT_ROUGH_KG;
  float fineKg = cfg::DEFAULT_FINE_KG;
};

class Feeding {
 public:
  void begin();
  void setRecipe(uint8_t station, const Recipe& r);
  const Recipe& recipe(uint8_t station) const { return recipes_[station % cfg::MAX_STATIONS]; }

  // 到站后手动/远程触发
  bool startStation(uint8_t station);
  void abort();
  bool busy() const { return state_ != FeedState::IDLE && state_ != FeedState::DONE && state_ != FeedState::ABORT; }

  void update(uint32_t nowMs);

  FeedState state() const { return state_; }
  const char* stateName() const;
  uint8_t station() const { return station_; }
  float doneRough() const { return doneRough_; }
  float doneFine() const { return doneFine_; }

  // 粗料门开启时间（ms），用于定开度；上位可调
  void setDoorOpenMs(uint32_t ms) { doorOpenMs_ = ms; }
  uint32_t doorOpenMs() const { return doorOpenMs_; }

 private:
  void enter(FeedState s, uint32_t now);
  void fail(const char* why);
  void finish(uint32_t now);

  Recipe recipes_[cfg::MAX_STATIONS];
  FeedState state_ = FeedState::IDLE;
  uint8_t station_ = 0;
  uint32_t stateSince_ = 0;
  uint32_t doorOpenMs_ = 1200;

  float roughStart_ = 0.0f;
  float fineStart_ = 0.0f;
  float doneRough_ = 0.0f;
  float doneFine_ = 0.0f;
  float roughPreclose_ = cfg::ROUGH_PRECHECK_KG;
  float finePreclose_ = cfg::FINE_PRECHECK_KG;
  bool doorOpened_ = false;
};

extern Feeding g_feeding;

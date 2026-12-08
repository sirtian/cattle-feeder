#include "feeding.h"

#include "board_io.h"

#include <math.h>
#include "safety.h"
#include "scale.h"
#include "state.h"
#include "vfd_bus.h"

Feeding g_feeding;

void Feeding::begin() {
  for (uint8_t i = 0; i < cfg::MAX_STATIONS; ++i) {
    recipes_[i].roughKg = cfg::DEFAULT_ROUGH_KG;
    recipes_[i].fineKg = cfg::DEFAULT_FINE_KG;
  }
  state_ = FeedState::IDLE;
}

void Feeding::setRecipe(uint8_t station, const Recipe& r) {
  if (station < cfg::MAX_STATIONS) recipes_[station] = r;
}

void Feeding::fail(const char* why) {
  enter(FeedState::ABORT, millis());
  g_state.mode = 0;
  g_io.allOff();
  g_vfd.stopAll();
  Serial.printf("[feed] abort: %s\n", why);
}

void Feeding::abort() {
  if (state_ != FeedState::IDLE) {
    enter(FeedState::ABORT, millis());
    g_state.mode = 0;
    g_io.allOff();
    g_vfd.stopAll();
  }
}

bool Feeding::startStation(uint8_t station) {
  if (busy() || station >= cfg::MAX_STATIONS) return false;
  if (!g_safety.motionAllowed()) return false;
  if (!g_scaleRough.valid() || !g_scaleFine.valid()) return false;

  station_ = station;
  roughPreclose_ = cfg::ROUGH_PRECHECK_KG;
  finePreclose_ = cfg::FINE_PRECHECK_KG;
  doorOpened_ = false;
  doneRough_ = 0.0f;
  doneFine_ = 0.0f;
  g_state.mode = 2;
  g_state.station = station;
  g_state.targetRoughKg = recipes_[station].roughKg;
  g_state.targetFineKg = recipes_[station].fineKg;
  enter(FeedState::PRECHECK, millis());
  return true;
}

void Feeding::enter(FeedState s, uint32_t now) {
  state_ = s;
  stateSince_ = now;
  g_state.feedState = uint8_t(s);
}

void Feeding::finish(uint32_t now) {
  g_state.doneRoughKg = doneRough_;
  g_state.doneFineKg = doneFine_;
  g_state.mode = 0;
  enter(FeedState::DONE, now);
}

void Feeding::update(uint32_t now) {
  // 安全优先：任何锁存故障立即退出
  if (busy() && !g_safety.motionAllowed()) {
    fail("safety");
    return;
  }

  switch (state_) {
    case FeedState::IDLE:
    case FeedState::DONE:
    case FeedState::ABORT:
      break;

    case FeedState::PRECHECK: {
      if (!g_scaleRough.stable() || !g_scaleFine.stable()) {
        if (now - stateSince_ > 5000) fail("weight unstable");
        break;
      }
      roughStart_ = g_scaleRough.kg();
      fineStart_ = g_scaleFine.kg();
      g_io.setRelay(pin::DoBit::RUN_ENABLE, true);
      g_io.brakeRelease(true);
      g_io.setRelay(pin::DoBit::BEACON, true);
      enter(FeedState::DOOR_OPEN, now);
      break;
    }

    case FeedState::DOOR_OPEN: {
      // 侧卸门开到预设开度：按时间估计（有上下极限保护）
      if (!doorOpened_) {
        g_io.doorUp();
        doorOpened_ = true;
        enter(FeedState::DOOR_OPEN, now);
        break;
      }
      if (now - stateSince_ >= doorOpenMs_ || g_io.doorUpper()) {
        g_io.doorStop();
        g_io.setRelay(pin::DoBit::CHAIN, true);
        g_io.setRelay(pin::DoBit::SIDE_BELT, true);
        enter(FeedState::ROUGH_FEED, now);
      }
      break;
    }

    case FeedState::ROUGH_FEED: {
      const float consumed = roughStart_ - g_scaleRough.kg();
      if (consumed >= recipes_[station_].roughKg - roughPreclose_) {
        g_io.doorDown();  // 关卡门
        enter(FeedState::ROUGH_SETTLE, now);
      } else if (now - stateSince_ > cfg::FEED_TIMEOUT_MS) {
        fail("rough timeout");
      }
      break;
    }

    case FeedState::ROUGH_SETTLE: {
      // 关门后侧带空转清料，再统计实际量
      if (now - stateSince_ >= cfg::SIDE_CLEAN_MS && (g_io.doorLower() || !g_io.doorMoving())) {
        g_io.doorStop();
        g_io.setRelay(pin::DoBit::CHAIN, false);
        g_io.setRelay(pin::DoBit::SIDE_BELT, false);
        doneRough_ = roughStart_ - g_scaleRough.kg();
        g_io.setRelay(pin::DoBit::AUGER, true);
        enter(FeedState::FINE_FEED, now);
      }
      break;
    }

    case FeedState::FINE_FEED: {
      const float consumed = fineStart_ - g_scaleFine.kg();
      if (consumed >= recipes_[station_].fineKg - finePreclose_) {
        g_io.setRelay(pin::DoBit::AUGER, false);
        enter(FeedState::CLEAN, now);
      } else if (now - stateSince_ > cfg::FEED_TIMEOUT_MS) {
        fail("fine timeout");
      }
      break;
    }

    case FeedState::CLEAN: {
      if (now - stateSince_ >= cfg::AUGER_CLEAN_MS) {
        doneFine_ = fineStart_ - g_scaleFine.kg();
        g_io.setRelay(pin::DoBit::BEACON, false);
        g_io.brakeRelease(false);
        g_io.setRelay(pin::DoBit::RUN_ENABLE, false);
        finish(now);
      }
      break;
    }

    case FeedState::DOOR_CLOSE: {
      g_io.doorDown();
      if (g_io.doorLower()) g_io.doorStop();
      break;
    }
  }

  g_state.doneRoughKg = doneRough_;
  g_state.doneFineKg = doneFine_;
}

const char* Feeding::stateName() const {
  switch (state_) {
    case FeedState::IDLE: return "idle";
    case FeedState::PRECHECK: return "precheck";
    case FeedState::DOOR_OPEN: return "door_open";
    case FeedState::ROUGH_FEED: return "rough_feed";
    case FeedState::ROUGH_SETTLE: return "rough_settle";
    case FeedState::FINE_FEED: return "fine_feed";
    case FeedState::DOOR_CLOSE: return "door_close";
    case FeedState::CLEAN: return "clean";
    case FeedState::DONE: return "done";
    case FeedState::ABORT: return "abort";
  }
  return "?";
}

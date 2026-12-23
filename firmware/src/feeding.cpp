#include "feeding.h"

#include "board_io.h"

#include "safety.h"
#include "state.h"
#include "vfd_bus.h"

Feeding g_feeding;

void Feeding::begin() {
  for (uint8_t i = 0; i < cfg::MAX_STATIONS; ++i) {
    recipes_[i].roughMs = cfg::DEFAULT_ROUGH_MS;
    recipes_[i].fineMs = cfg::DEFAULT_FINE_MS;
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

  station_ = station;
  doorOpened_ = false;
  doneRoughMs_ = 0;
  doneFineMs_ = 0;
  g_state.mode = 2;
  g_state.station = station;
  g_state.targetRoughMs = recipes_[station].roughMs;
  g_state.targetFineMs = recipes_[station].fineMs;
  g_state.doneRoughMs = 0;
  g_state.doneFineMs = 0;
  enter(FeedState::PRECHECK, millis());
  return true;
}

void Feeding::enter(FeedState s, uint32_t now) {
  state_ = s;
  stateSince_ = now;
  g_state.feedState = uint8_t(s);
}

void Feeding::finish(uint32_t now) {
  g_state.doneRoughMs = doneRoughMs_;
  g_state.doneFineMs = doneFineMs_;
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
      // 无称重模块：不再等待重量稳定，直接进入开门流程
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
      const uint32_t elapsed = now - stateSince_;
      const uint32_t roughMs = recipes_[station_].roughMs;
      if (elapsed >= roughMs) {
        doneRoughMs_ = elapsed;
        g_io.doorDown();  // 到时关卡门
        enter(FeedState::ROUGH_SETTLE, now);
      } else if (elapsed > cfg::FEED_TIMEOUT_MS) {
        fail("rough timeout");
      }
      break;
    }

    case FeedState::ROUGH_SETTLE: {
      // 关门后侧带空转清料，再切精料
      if (now - stateSince_ >= cfg::SIDE_CLEAN_MS && (g_io.doorLower() || !g_io.doorMoving())) {
        g_io.doorStop();
        g_io.setRelay(pin::DoBit::CHAIN, false);
        g_io.setRelay(pin::DoBit::SIDE_BELT, false);
        g_io.setRelay(pin::DoBit::AUGER, true);
        enter(FeedState::FINE_FEED, now);
      }
      break;
    }

    case FeedState::FINE_FEED: {
      const uint32_t elapsed = now - stateSince_;
      const uint32_t fineMs = recipes_[station_].fineMs;
      if (elapsed >= fineMs) {
        doneFineMs_ = elapsed;
        g_io.setRelay(pin::DoBit::AUGER, false);
        enter(FeedState::CLEAN, now);
      } else if (elapsed > cfg::FEED_TIMEOUT_MS) {
        fail("fine timeout");
      }
      break;
    }

    case FeedState::CLEAN: {
      if (now - stateSince_ >= cfg::AUGER_CLEAN_MS) {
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

  g_state.doneRoughMs = doneRoughMs_;
  g_state.doneFineMs = doneFineMs_;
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

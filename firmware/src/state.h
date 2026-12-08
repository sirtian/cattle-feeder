// 全局运行状态（控制任务写，遥测/日志任务读；原型阶段不加锁，字段为 32 位原子读）
#pragma once

#include <stdint.h>

struct SysState {
  // 称重
  float roughKg = 0.0f;
  float fineKg = 0.0f;
  bool weightStable = false;

  // 母线
  float bus24V = 0.0f;
  float bus48V = 0.0f;

  // 输入
  bool estopOk = false;
  bool bumpOk = false;
  bool docked = false;
  bool manualMode = false;
  bool binFull = false;
  bool tilt = false;

  // 输出
  bool brakeReleased = false;
  bool chainOn = false;
  bool sideOn = false;
  bool augerOn = false;
  float doorCurrentA = 0.0f;
  bool doorMoving = false;

  // 行走
  float driveLeftPct = 0.0f;
  float driveRightPct = 0.0f;

  // 安全/故障
  uint32_t faults = 0;
  bool latched = false;

  // 运行模式与投料
  uint8_t mode = 0;           // 0=IDLE 1=MANUAL 2=FEED
  uint8_t station = 0;
  uint8_t feedState = 0;
  float targetRoughKg = 0.0f;
  float targetFineKg = 0.0f;
  float doneRoughKg = 0.0f;
  float doneFineKg = 0.0f;

  // 通信
  bool wifiOk = false;
  bool mqttOk = false;
  uint32_t linkAgeMs = 0;

  uint32_t uptimeS = 0;
  uint32_t freeHeap = 0;
};

extern SysState g_state;

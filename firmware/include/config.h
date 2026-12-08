// 系统配置：阈值、时序、标定默认值、站点与网络参数
#pragma once

#include <stdint.h>

namespace cfg {

// ---- 版本 ----
constexpr const char* FW_VERSION = "0.1.0";

// ---- 控制周期 ----
constexpr uint32_t CONTROL_HZ        = 20;                 // 主控制任务
constexpr uint32_t CONTROL_PERIOD_MS = 1000 / CONTROL_HZ;
constexpr uint32_t TELEMETRY_MS      = 1000;               // 遥测上报
constexpr uint32_t LOG_MS            = 2000;               // 本地日志
constexpr uint32_t WDT_KICK_MS       = 100;                // 硬件看门狗喂狗

// ---- 称重 ----
constexpr uint8_t  ADS_PGA            = 64;                // PGA=64，输入 ±VREF/64
constexpr float    ADS_VREF           = 2.500f;            // REF5025
// 满量程 ±VREF/PGA，24 位有符号：LSB = VREF/(2^23·PGA)
constexpr float    ADS_LSB_VOLT      = ADS_VREF / (8388608.0f * ADS_PGA);
constexpr uint8_t  ADS_DRATE          = 0x82;              // 100 SPS
constexpr uint8_t  ADS_MUX_ROUGH      = 0x01;              // AIN0(+) / AIN1(-)
constexpr uint8_t  ADS_MUX_FINE       = 0x23;              // AIN2(+) / AIN3(-)
constexpr uint8_t  ADS_MUX_24V        = 0x48;              // AIN4(+) / AINCOM
constexpr uint8_t  ADS_MUX_48V        = 0x58;              // AIN5(+) / AINCOM

// 默认标定系数（kg/code）：capacity / (2^23 * PGA * 4e-3)
// 4e-3 = 2 mV/V × 2（EXC = 2×VREF 的比率关系）
constexpr float    ROUGH_KG_PER_CODE  = 450.0f / (8388608.0f * ADS_PGA * 0.004f);
constexpr float    FINE_KG_PER_CODE   = 150.0f / (8388608.0f * ADS_PGA * 0.004f);
constexpr float    WEIGHT_FILTER_ALPHA = 0.20f;            // EMA 系数
constexpr uint8_t  WEIGHT_MEDIAN_N     = 5;                // 中值滤波点数
constexpr float    WEIGHT_STABLE_KG    = 0.5f;             // 静止判据（kg）
constexpr uint32_t WEIGHT_STABLE_MS    = 800;

// 母线检测分压（S1：24V 15/115，48V 6.8/106.8）
constexpr float    DIV_24V            = 115.0f / 15.0f;
constexpr float    DIV_48V            = 106.8f / 6.8f;

// ---- 卸料控制 ----
constexpr float    ROUGH_PRECHECK_KG  = 10.0f;   // 侧卸门提前关量（车体称重）
constexpr float    FINE_PRECHECK_KG   = 1.5f;    // 精料绞龙提前停量
constexpr uint32_t SIDE_CLEAN_MS      = 2500;    // 侧带清料
constexpr uint32_t AUGER_CLEAN_MS     = 1500;
constexpr uint32_t FEED_TIMEOUT_MS    = 180000;  // 单站投料超时

// ---- 门 ----
constexpr float    DOOR_CURR_STALL_A  = 6.0f;    // 堵转电流阈值（A，按采样电阻换算）
constexpr float    DOOR_CURR_ADC_V_PER_A = 0.10f; // 采样电压/电流（待实测标定）
constexpr uint32_t DOOR_MOVE_TIMEOUT_MS = 8000;
constexpr float    DOOR_OPEN_MM_PER_S = 40.0f;

// ---- 安全 / 通信 ----
constexpr uint32_t DRIVE_DEADMAN_MS   = 600;     // 远程驾驶指令超时停车
constexpr uint32_t LINK_LOSS_STOP_MS  = 2000;    // 链路丢失停车
constexpr uint32_t FAULT_RESET_HOLD_MS= 1000;    // 复位需保持
constexpr uint8_t  MAX_DRIVES         = 5;       // RS485 驱动器 1..5

// ---- 站点 ----
constexpr uint8_t  MAX_STATIONS       = 50;
constexpr float    DEFAULT_ROUGH_KG   = 4.5f;    // 5 cm 秸秆 4–5 kg/头·日
constexpr float    DEFAULT_FINE_KG    = 5.5f;    // 精料 5–6 kg/头·日
constexpr uint8_t  MEALS_PER_DAY      = 2;       // 每日 2 顿（可配 3）

// ---- 网络（部署时修改） ----
constexpr const char* WIFI_SSID       = "FARM_AP";
constexpr const char* WIFI_PASS       = "change-me";
constexpr const char* MQTT_HOST       = "192.168.1.10";
constexpr uint16_t    MQTT_PORT       = 1883;
constexpr const char* MQTT_USER       = "";
constexpr const char* MQTT_PASS       = "";
constexpr const char* DEVICE_ID       = "p10a-001";
constexpr const char* OTA_HOSTNAME    = "p10a-001";

// ---- 驱动器 Modbus（按实际变频器手册修改） ----
struct VfdMap {
  uint8_t addr;        // Modbus 从站地址
  uint16_t reg_run;    // 运行命令寄存器
  uint16_t reg_speed;  // 速度给定寄存器
  uint16_t reg_status; // 状态/故障寄存器
};
constexpr VfdMap VFD_CHAIN  = {1, 0x2000, 0x2001, 0x2100};
constexpr VfdMap VFD_SIDE   = {2, 0x2000, 0x2001, 0x2100};
constexpr VfdMap VFD_AUGER  = {3, 0x2000, 0x2001, 0x2100};
constexpr VfdMap VFD_LEFT   = {4, 0x2000, 0x2001, 0x2100};
constexpr VfdMap VFD_RIGHT  = {5, 0x2000, 0x2001, 0x2100};

}  // namespace cfg

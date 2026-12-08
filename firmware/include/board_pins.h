// P10-A 控制器板 pin map（ESP32-S3-WROOM-1，依据 P10-A 原理图 S2 页网表）
// 模块引脚号 -> GPIO：4→GPIO4 ... 见 README 的映射表。
#pragma once

#include <stdint.h>

namespace pin {

// ---- 直连 DI（光耦输入，24V） ----
constexpr int DI_ESTOP           = 4;   // DI1 急停回路状态（NC，正常高）
constexpr int DI_BUMP            = 5;   // DI2 防撞条（NC）
constexpr int DI_DOOR_UP_LIMIT   = 6;   // DI3 门上极限（NC）
constexpr int DI_DOOR_DOWN_LIMIT = 7;   // DI4 门下极限（NC）
constexpr int DI_CHARGE_DOCK     = 15;  // DI5 充电到位/联锁（NO）
constexpr int DI_MANUAL_MODE     = 16;  // DI6 手/自动钥匙（NO）

// ---- 门 H 桥电流采样（ADC1） ----
constexpr int ADC_DOOR_CURR_L    = 1;   // GPIO1
constexpr int ADC_DOOR_CURR_R    = 2;   // GPIO2

// ---- 外部看门狗喂狗 ----
constexpr int WDT_KICK           = 8;   // GPIO8

// ---- ADS1256 / SD 共用 SPI2 ----
constexpr int ADS_DRDY           = 9;   // GPIO9  ADS_DRDY
constexpr int ADS_CS             = 10;  // GPIO10 SPI_CS_ADC
constexpr int SPI_MOSI           = 11;  // GPIO11
constexpr int SPI_SCK            = 12;  // GPIO12
constexpr int SPI_MISO           = 13;  // GPIO13
constexpr int SD_CS              = 14;  // GPIO14  SD_CS

// ---- I2C（MCP23017 / DS3231 / SC16IS752） ----
constexpr int I2C_SDA            = 38;  // GPIO38
constexpr int I2C_SCL            = 39;  // GPIO39
constexpr int MCP_INT            = 46;  // GPIO46（输入专用）

// ---- HMI（串口屏，UART1） ----
constexpr int HMI_TX             = 17;  // GPIO17
constexpr int HMI_RX             = 18;  // GPIO18

// ---- RS485 驱动器总线（UART2，隔离） ----
constexpr int RS485_TX           = 47;  // GPIO47
constexpr int RS485_RX           = 48;  // GPIO48

// ---- USB（原生，烧录/CDC） ----
constexpr int USB_DM             = 19;  // GPIO19
constexpr int USB_DP             = 20;  // GPIO20

// ---- I2C 地址 ----
constexpr uint8_t MCP_ADDR_MAIN  = 0x20;  // P00-P07 输入 / P10-P17 输出
constexpr uint8_t MCP_ADDR_AUX   = 0x21;  // 备用 DO（P20…）
constexpr uint8_t RTC_ADDR       = 0x68;  // DS3231
constexpr uint8_t SC16IS_ADDR    = 0x4D;  // SC16IS752（A0=1,A1=0）

// ---- MCP23017 端口位定义 ----
// 主片 port A（P00-P07）= DI7..DI14
enum class DiExt : uint8_t {
  CHAIN_ALARM = 0,   // P00 链板驱动器报警
  SIDE_ALARM  = 1,   // P01 侧带驱动器报警
  AUGER_ALARM = 2,   // P02 绞龙驱动器报警
  LEFT_ALARM  = 3,   // P03 左行走报警
  RIGHT_ALARM = 4,   // P04 右行走报警
  BIN_FULL    = 5,   // P05 料仓满/料位
  TILT_ALARM  = 6,   // P06 倾角报警
  SPARE       = 7,   // P07 备用
};

// 主片 port B（P10-P17）= 8 路继电器
enum class DoBit : uint8_t {
  RUN_ENABLE  = 0,   // P10 运行使能（安全链）
  CHAIN       = 1,   // P11 链板使能
  SIDE_BELT   = 2,   // P12 侧带使能
  AUGER       = 3,   // P13 绞龙使能
  DOOR_UP     = 4,   // P14 门上
  DOOR_DOWN   = 5,   // P15 门下
  BEACON      = 6,   // P16 警示灯/蜂鸣
  BRAKE       = 7,   // P17 抱闸释放（1=释放，0=抱闸）
};

}  // namespace pin

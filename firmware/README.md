# P10-A 投料车控制器固件（ESP32-S3）

> 对应硬件：P10-A 控制器载板（ESP32-S3-WROOM-1 + ADS1256 + MCP23017 + SC16IS752）
> 版本：0.1.0（骨架 + 核心驱动 + 单站投料状态机）

## 1. 目录

```
firmware/
  platformio.ini
  include/
    board_pins.h     引脚与 MCP 位定义
    config.h         阈值/时序/标定默认值/网络参数
  src/
    main.cpp         任务划分与远控指令分发
    ads1256.*        ADS1256 24 位 ADC
    scale.*          称重滤波/两点标定/母线检测
    mcp23017.*       MCP23017 I2C IO 扩展
    board_io.*       DI 去抖、继电器、门 H 桥/限位/堵转
    safety.*         故障锁存与安全停机
    modbus_rtu.*     最小 Modbus RTU 主站
    vfd_bus.*        5 台变频器（链板/侧带/绞龙/左右行走）
    sc16is752.*      BMS/充电机双 UART
    hmi.*            Nextion 串口屏
    sd_log.*         SD 日志与事件
    net.*            Wi-Fi / MQTT / OTA 与远程指令
    feeding.*        单站投料状态机（失重法）
    state.h          全局状态快照
```

## 2. 引脚映射（模块引脚 → GPIO → 网络）

| 功能 | 网络 | GPIO | 说明 |
|---|---|---|---|
| 急停回路 | DI1 | 4 | NC，正常低 |
| 防撞条 | DI2 | 5 | NC |
| 门上极限 | DI3 | 6 | NC |
| 门下极限 | DI4 | 7 | NC |
| 充电到位 | DI5 | 15 | NO |
| 手/自动 | DI6 | 16 | NO |
| 门电流 L/R | — | 1 / 2 | ADC1 |
| 看门狗喂狗 | WDT_KICK | 8 | 10 Hz 翻转 |
| ADS DRDY/CS | — | 9 / 10 | SPI2 |
| SPI | — | MOSI 11 / SCK 12 / MISO 13 | 与 SD 共用 |
| SD CS | SD_CS | 14 | |
| I2C | SDA/SCL | 38 / 39 | MCP23017、DS3231、SC16IS752 |
| MCP 中断 | MCP_INT | 46 | 输入专用 |
| HMI | TX/RX | 17 / 18 | UART1 |
| RS485 | TX/RX | 47 / 48 | UART2，115200 |
| USB | DM/DP | 19 / 20 | 原生 USB |

MCP23017（0x20）：P00–P07 = DI7–DI14；P10–P17 = 8 路继电器（运行使能、链板、侧带、绞龙、门上、门下、警示、抱闸释放）。备用片 0x21 可选。

## 3. 任务与周期

| 任务 | 核心 | 周期 | 内容 |
|---|---|---|---|
| control | 1 | 20 Hz | IO/安全/称重（两通道交替，各 10 Hz）/投料状态机/母线 2 s/看门狗 |
| comm | 0 | 10 ms | Wi-Fi/MQTT/OTA、HMI 轮询、遥测 1 s、SD 日志 2 s |

## 4. 安全逻辑

- 急停、防撞、驱动器报警、倾角、门堵转、料满、链路丢失 → 立即 `allOff()`（链板/侧带/绞龙停、抱闸抱住、警示灯亮）并锁存；
- 锁存后必须显式 `reset`（远程或本地），且原因消失并保持 1 s 才清除；
- 远程驾驶 deadman：600 ms 未收到 `drive` 指令自动停车；
- 门上下互斥；未上运行使能时禁止作业输出（抱闸/警示除外）。

## 5. 投料流程（单站）

`PRECHECK → DOOR_OPEN → ROUGH_FEED → ROUGH_SETTLE → FINE_FEED → CLEAN → DONE`

- 粗料：车体称重失重法，链板+侧带；到 `目标-10 kg` 关卡门，侧带空转 2.5 s 清料；
- 精料：精料仓称重，绞龙到 `目标-1.5 kg` 停；
- 每站配方可远程下发；超时 180 s 自动中止。

## 6. MQTT 协议

- 上行 `cattle/<id>/state`：`rough/fine/targetR/targetF/bus24/bus48/faults/mode/feed/driveL/driveR/wifi/mqtt/rssi/heap`
- 上行 `cattle/<id>/event`：`{level,msg}`
- 下行 `cattle/<id>/cmd`：

```json
{"cmd":"drive","l":35,"r":35}
{"cmd":"stop"}
{"cmd":"reset"}
{"cmd":"door","action":"up|down|stop"}
{"cmd":"feed","station":0,"rough":4.5,"fine":5.5}
{"cmd":"enable","on":true}
{"cmd":"chain","on":true}
{"cmd":"side","on":true}
{"cmd":"auger","on":true}
{"cmd":"brake","on":true}
{"cmd":"manual","on":true}
{"cmd":"tare"}
{"cmd":"cal_span","kg":50.0}
```

## 7. 构建与烧录

```bash
pip install platformio
cd firmware
pio run                 # 编译（已验证：RAM 15.6%，Flash 13.3%）
pio run -t upload       # USB 烧录
pio device monitor      # 串口日志
```

> 注意：项目路径含中文时，Windows 下 `ld` 无法写 map 文件；`platformio.ini` 已把
> `build_dir` 指到 `C:/p10a_build`（ASCII 路径）。产物：`C:/p10a_build/esp32s3/firmware.bin`。
> 已按 16 MB Flash（ESP32-S3-WROOM-1-N16R8）+ 8 MB 八线 PSRAM 配置（`qio_opi`）。

## 8. 上电 bring-up 顺序（建议）

1. 仅 USB 供电，确认串口打印与 `g_io.begin()`（MCP 0x20 应答）；
2. 万用表确认 5V/3V3/6V/EXC_5V 与 VREF=2.500 V；
3. 用信号源或砝码检查 ADS1256 原始码随载荷线性变化；
4. 逐个点动继电器（远程 `chain/side/auger/door/brake`），确认对应执行器动作与抱闸逻辑；
5. RS485 接 1 台变频器，核对 Modbus 地址/寄存器（见 `config.h` 的 `VFD_*`）；
6. 接入 Wi-Fi/MQTT，确认 `state` 上报与 `drive` 远程控制、deadman 停车；
7. 两通道标定：空载 `tare`，加载标准砝码 `cal_span`，记录误差；
8. 单站空跑投料（不装料）验证门/链板/侧带/绞龙时序与超时保护。

## 9. 已知假设 / TODO

- 变频器 Modbus 寄存器为占位（`0x2000/0x2001/0x2100`），需按实际品牌手册修改；
- SC16IS752 晶振按 14.7456 MHz、115200 计算分频，若板上晶振不同需调整；
- 门开度用“开门时间”近似（默认 1200 ms），需现场标定；
- 门电流采样换算系数 `DOOR_CURR_ADC_V_PER_A` 待实测；
- DI 极性按“NC 正常低、NO 动作高”假设，若光耦接法不同需改 `board_io.cpp` 顶部常量；
- MQTT 暂用明文 1883，量产建议 TLS + 设备证书；
- 称重标定系数目前仅保存在 RAM，后续写入 NVS；
- 多站自动行走/定位未实现（当前为远程驾驶 + 到站触发投料）。

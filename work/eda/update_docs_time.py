from pathlib import Path
root = Path(r'C:\项目文件\09 智能养牛项目')

# --- docs/原理图说明/S5-称重ADC.md -> 标记已移除 ---
p = root / 'docs/原理图说明/S5-称重ADC.md'
p.write_text('''# S5 · 称重电路（已移除）

> 2026-12-23：按“原理图验证暂不考虑称重模块”要求，**已从原理图删除全部称重/ADC 相关页面与元器件**：
> - 原 `S5-Weigh-A2`（ADS1256、晶振 Y3、RC 滤波、J17 等）
> - 原 `S5-Weigh-B`（称重端子 J18/J19/J33–J35、C85/C86、母线检测滤波）
> - 原 `S5-REF`（REF5025、激励/6V 电路）
>
> 同时移除了 S1 上的 24V/48V 母线分压检测电路（R4–R7、C7/C8、J2）以及 S2 上的
> `ADS_DRDY`、`SPI_CS_ADC` 连接；SPI 总线保留给 SD 卡使用。
>
> 投料量控制改为按时间开环控制（链板/侧带/绞龙运行时长），见固件 `feeding.cpp` 与 `firmware/README.md`。
''', encoding='utf-8')

# --- docs/原理图说明/README.md ---
p = root / 'docs/原理图说明/README.md'
s = p.read_text(encoding='utf-8')
s = s.replace('''          S2 ESP32-S3 ── I2C ── MCP23017 ── ULN2803 ── K1–K8 ── DO1–DO8（S4）
             │  │  │
             │  │  └── SPI ── ADS1256（S5，6 路称重 + 母线检测）
             │  └───── UART2 ── MAX13487 ── 5 台驱动器 RS485（S6-B）''', '''          S2 ESP32-S3 ── I2C ── MCP23017 ── ULN2803 ── K1–K8 ── DO1–DO8（S4）
             │  │
             │  └───── UART2 ── MAX13487 ── 5 台驱动器 RS485（S6-B）''')
s = s.replace('| S1 | [S1-电源.md](S1-电源.md) | 24V 输入、5V/3.3V、母线检测 | 25 |',
              '| S1 | [S1-电源.md](S1-电源.md) | 24V 输入、5V/3.3V（母线检测已移除） | 17 |')
s = s.replace('| S5 | [S5-称重ADC.md](S5-称重ADC.md) | ADS1256 称重/母线检测（A2/B 两页） | 23 |',
              '| S5 | [S5-称重ADC.md](S5-称重ADC.md) | **已移除**：2026-12-23 删除称重/ADC 页面及元器件 | 0 |')
s = s.replace('合计 151 个器件（与 PCB 一致）。', '当前原理图保留 7 个功能页；原称重相关 3 页已删除（PCB 尚未同步修改，仍保留原封装）。')
s = s.replace('| `AIN0–3` / `AIN0_F–3_F` | ADS1256 通道 / 现场侧滤波后 |\n', '')
s = s.replace('3. S5：称重与母线检测（注意 VREF 缺基准）；\n', '')
s = s.replace('4. S6：通信与存储；\n5. S7：外部连接。', '3. S6：通信与存储；\n4. S7：外部连接。')
s = s.replace('| S5 | **VREF 无基准源**，只有 C64/C65 滤波 | 补 2.5V 基准（REF5025/ADR4525），否则 ADS1256 无法工作 |\n', '')
s = s.replace('- 原理图页名：`S1-Power`、`S2-MCU`、`S3-DI-A/B`、`S4-DO-A/B`、`S5-Weigh-A2/B`、`S6-Comm-A/B`、`S7-Conn`。',
              '- 原理图页名：`S1-Power`、`S2-MCU`、`S3-DI-A/B`、`S4-DO-A/B`、`S6-Comm-A/B`、`S7-Conn`（原 `S5-Weigh-A2/B`、`S5-REF` 已删除）。')
p.write_text(s, encoding='utf-8')

# --- S1 doc ---
p = root / 'docs/原理图说明/S1-电源.md'
s = p.read_text(encoding='utf-8')
s = s.replace('> 工程页名：`S1-Power`　元件：25 个', '> 工程页名：`S1-Power`　元件：17 个（2026-12-23 移除母线检测 R4–R7、C7/C8、J2 后）')
s = s.replace('把现场 24 V 转换成控制板需要的 **5 V / 3.3 V**，并对 24 V、48 V 母线做分压检测，供 ADC 监测。',
              '把现场 24 V 转换成控制板需要的 **5 V / 3.3 V**。（原 24 V/48 V 母线分压检测已随称重模块移除。）')
s = s.replace('''J1 24V_IN ─ F1 5A ─ D2 SS54 ─ 24V_P ─┬─ XL4015 Buck ─ L1 ─ 5V ─ AMS1117 ─ 3V3
                                     ├─ 继电器/门推杆/抱闸（24V）
                                     ├─ J51 辅助 24V 输出
                                     └─ R4/R5 分压 → 24V_SENSE
J2 48V_IN ─ R6/R7 分压 → 48V_SENSE
D1 SMBJ33A 24V 母线浪涌吸收；C1/C2 母线储能''', '''J1 24V_IN ─ F1 5A ─ D2 SS54 ─ 24V_P ─┬─ XL4015 Buck ─ L1 ─ 5V ─ AMS1117 ─ 3V3
                                     ├─ 继电器/门推杆/抱闸（24V）
                                     └─ J51 辅助 24V 输出
D1 SMBJ33A 24V 母线浪涌吸收；C1/C2 母线储能''')
s = s.replace('''| 24V 检测 | 24×15/(100+15) | **3.13 V** |
| 48V 检测 | 48×6.8/(100+6.8) | **3.06 V** |''', '')
for line in [
    '| R4 | 100k | Sense | 1→24V_P; 2→24V_SENSE |\n',
    '| R5 | 15k | Sense | 1→24V_SENSE; 2→GND |\n',
    '| C7 | 100nF | Sense | 1→24V_SENSE; 2→GND |\n',
    '| J2 | KF301-2P | Sense | 1→48V_IN; 2→GND |\n',
    '| R6 | 100k | Sense | 1→48V_IN; 2→48V_SENSE |\n',
    '| R7 | 6.8k | Sense | 1→48V_SENSE; 2→GND |\n',
    '| C8 | 100nF | Sense | 1→48V_SENSE; 2→GND |\n',
    '- `24V_SENSE / 48V_SENSE` 送 ADS1256 的 AIN4/AIN5（见 S5），软件需按分压比还原。\n',
    '- **VREF 基准源不在本页**：ADS1256 的 VREF 目前只有滤波电容（见 S5 说明），需补 2.5 V 基准。\n',
]:
    s = s.replace(line, '')
s += '\n> 2026-12-23：称重/ADC 模块已从原理图移除，同时删除 R4/R5/R6/R7/C7/C8/J2 及 24V_SENSE/48V_SENSE/48V_IN 网络。\n'
p.write_text(s, encoding='utf-8')

# --- S2 doc ---
p = root / 'docs/原理图说明/S2-主控MCU.md'
s = p.read_text(encoding='utf-8')
s = s.replace('系统主控：Wi-Fi 上云、远程驾驶/投喂状态机、DI/DO、RS485、ADS1256 称重、SD 日志、HMI 串口。',
              '系统主控：Wi-Fi 上云、远程驾驶/投喂状态机、DI/DO、RS485、SD 日志、HMI 串口（称重 ADC 已移除）。')
s = s.replace('| 中断 | MCP_INT / ADS_DRDY | 16 / 17 |', '| 中断 | MCP_INT | 16 |')
s = s.replace('| SPI（ADC/SD） | CS/MOSI/SCK/MISO | 18–21 |', '| SPI（SD） | SPI_MOSI/SCK/MISO | 19–21 |')
s = s.replace('15→; 16→MCP_INT; 17→ADS_DRDY; 18→SPI_CS_ADC; 19→SPI_MOSI; 20→SPI_SCK; 21→SPI_MISO;',
              '15→; 16→MCP_INT; 17→; 18→; 19→SPI_MOSI; 20→SPI_SCK; 21→SPI_MISO;')
s += '\n> 2026-12-23：已删除 `ADS_DRDY`、`SPI_CS_ADC` 走线，U3 对应引脚（模块引脚 17/18）标记 No-Connect；SPI 总线保留给 SD 卡。\n'
p.write_text(s, encoding='utf-8')

# --- docs/13 ---
p = root / 'docs/13-板载软件设计.md'
s = p.read_text(encoding='utf-8')
s = s.replace('> 目标：15 天无人值守的“远程驾驶投料车”控制器——远程驾驶 + 到站投料 + 安全联锁 + 台账。',
              '> 目标：15 天无人值守的“远程驾驶投料车”控制器——远程驾驶 + 到站投料 + 安全联锁 + 台账。\n> 2026-12-23 更新：移除称重 ADC，投料量改用上料时长开环控制。')
s = s.replace('卸料执行（链板/侧带/绞龙/侧卸门）、称重计量（失重法）、安全联锁',
              '卸料执行（链板/侧带/绞龙/侧卸门）、时间法投料控制、安全联锁')
s = s.replace('| control | 1 | 20 Hz | 读取 DI/门电流、安全判定、两路称重交替采样（各 10 Hz）、投料状态机、母线 2 s、硬件看门狗 |',
              '| control | 1 | 20 Hz | 读取 DI/门电流、安全判定、投料状态机、硬件看门狗 |')
s = s.replace('SPI（ADS1256 与 SD 共用）只在控制任务访问，避免总线竞争；I2C（MCP/SC16/RTC）在各自初始化后由控制或通信任务使用，MCP 读取在控制任务。',
              'SPI 由 SD 日志独占（CS=GPIO14）；I2C（MCP/SC16/RTC）在各自初始化后由控制或通信任务使用，MCP 读取在控制任务。')
s = s.replace('''| `Ads1256` | `begin/setMux/read/readAverage` | 24 位、PGA=64、100 SPS；DRDY 忙等（单次 ≤50 ms 超时） |
| `Scale` | `update/kg/stable/tare/calibrate/readBusVoltage` | 中值+EMA；两点标定；比例型激励（EXC=2×VREF） |
''', '')
s = s.replace('''- 粗料：车体称重失重；到“目标 − 10 kg”关卡门，侧带清料 2.5 s；
- 精料：精料仓称重；到“目标 − 1.5 kg”停绞龙，清料 1.5 s；
- 单站超时 180 s；启动前要求两路称重稳定、无锁存故障。''', '''- 粗料：链板+侧带运行 `rough_ms`（默认 6000 ms，可远程下发）后关卡门，侧带清料 2.5 s；
- 精料：绞龙运行 `fine_ms`（默认 6000 ms，可远程下发）后停绞龙，清料 1.5 s；
- 单站超时 180 s；启动前要求无锁存故障。上料量按时长×现场实测流量换算。''')
s = s.replace('''- 称重：空载 `tare` → 标准砝码 `cal_span`（先粗料通道，精料通道同理扩展）；
- 门开度：`doorOpenMs`（默认 1200 ms）现场标定；''', '''- 投料时长：`rough_s` / `fine_s`（秒）现场标定，按实际下料流量换算到目标重量；
- 门开度：`doorOpenMs`（默认 1200 ms）现场标定；''')
s = s.replace('1. **台架**：称重线性/重复性（±0.05 kg）、门/链板/侧带/绞龙时序、急停与 deadman；',
              '1. **台架**：粗/精料时长-落料量标定、门/链板/侧带/绞龙时序、急停与 deadman；')
s = s.replace('（断网、断电续跑、堵料、称重异常、驱动器报警）', '（断网、断电续跑、堵料、驱动器报警）')
s = s.replace('- 称重系数写入 NVS + 多站配方表；', '- 投料时长配方写入 NVS + 多站配方表；')
p.write_text(s, encoding='utf-8')

# --- docs/11 key lines ---
p = root / 'docs/11-P10-A-控制器设计.md'
s = p.read_text(encoding='utf-8')
s = s.replace('| 控制 | 远程驾驶、10 站自动投喂、先粗后精、称重闭环 |', '| 控制 | 远程驾驶、10 站自动投喂、先粗后精、按上料时长开环控制（称重暂缓） |')
s = s.replace('| 称重 | ADS1256（SPI，24bit，8 通道） | 6 路称重 + 24V/48V 分压监测；5V 激励 |',
              '| 称重 | **暂缓/已从原理图移除** | ADS1256、6 路称重、激励与母线检测已删除；程序改按上料时长控制 |')
s = s.replace('| S5 | ADS1256/6 路称重/24V/48V 分压 | ADS1256、5V 激励、RC+TVS |',
              '| S5 | **已移除**（原 ADS1256/称重/分压） | 原 S5-Weigh-A2/B 与 S5-REF 页已删除 |')
s = s.replace('| AI | 箱体 3×150kg | 5V 激励/差分 | ADS1256 CH0–2 | 屏蔽双绞 |\n| AI | 精料 3×50kg | 5V 激励/差分 | ADS1256 CH3–5 | — |\n| AI | 24V/48V 母线 | 分压 | ADS1256 CH6/7 | 监测 |\n',
              '')
s += '\n> 2026-12-23：称重 ADС 电路及器件已从原理图剔除（S1 母线检测、S2 ADS 引脚、S5 三页），投料改按上料时长控制；PCB 暂未同步修改。\n'
p.write_text(s, encoding='utf-8')
print('docs updated')

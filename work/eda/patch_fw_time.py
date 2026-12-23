from pathlib import Path
base = Path(r'C:\项目文件\09 智能养牛项目\firmware')

p = base / 'src/main.cpp'
s = p.read_text(encoding='utf-8')
s = s.replace('#include "ads1256.h"\n', '')
s = s.replace('#include "scale.h"\n', '')
s = s.replace('// 任务划分：controlTask（20 Hz，核心 1）负责 IO/称重/安全/投料；commTask（核心 0）负责网络/HMI/日志。',
              '// 任务划分：controlTask（20 Hz，核心 1）负责 IO/安全/投料；commTask（核心 0）负责网络/HMI/日志。')
s = s.replace('uint32_t g_lastBus = 0;\n', '')
old_feed = '''    case CmdType::FEED:
      if (c.station >= 0) {
        Recipe r = g_feeding.recipe(uint8_t(c.station));
        if (c.rough > 0) r.roughKg = c.rough;
        if (c.fine > 0) r.fineKg = c.fine;
        g_feeding.setRecipe(uint8_t(c.station), r);
        g_net.publishEvent("info", g_feeding.startStation(uint8_t(c.station)) ? "feed start"
                                                                           : "feed reject");
      }
      break;'''
new_feed = '''    case CmdType::FEED:
      if (c.station >= 0) {
        const uint8_t st = uint8_t(c.station);
        if (st >= cfg::MAX_STATIONS) break;
        Recipe r = g_feeding.recipe(st);
        if (c.roughS > 0.0f) {
          const uint32_t ms = uint32_t(c.roughS * 1000.0f + 0.5f);
          r.roughMs = ms > cfg::MAX_FEED_MS ? cfg::MAX_FEED_MS : ms;
        }
        if (c.fineS > 0.0f) {
          const uint32_t ms = uint32_t(c.fineS * 1000.0f + 0.5f);
          r.fineMs = ms > cfg::MAX_FEED_MS ? cfg::MAX_FEED_MS : ms;
        }
        g_feeding.setRecipe(st, r);
        g_net.publishEvent("info", g_feeding.startStation(st) ? "feed start" : "feed reject");
      }
      break;'''
assert old_feed in s
s = s.replace(old_feed, new_feed)
old_cal = '''    case CmdType::CAL_TARE:
      g_scaleRough.tare();
      g_scaleFine.tare();
      g_net.publishEvent("info", "tare done");
      break;
    case CmdType::CAL_SPAN:
      if (c.spanKg > 0) g_scaleRough.calibrate(c.spanKg);
      g_net.publishEvent("info", "cal span done");
      break;
'''
assert old_cal in s
s = s.replace(old_cal, '')
old_ctrl = '''void controlTask(void*) {
  uint32_t last = millis();
  uint8_t scaleToggle = 0;
  for (;;) {
    const uint32_t now = millis();

    g_io.update(now);
    g_safety.update(now);

    // 两个称重通道交替采样（各约 10 Hz）
    if (scaleToggle == 0) g_scaleRough.update(); else g_scaleFine.update();
    scaleToggle ^= 1;

    // 母线检测每 2 s（会占用 ADC，放在控制任务内避免 SPI 竞争）
    if (now - g_lastBus > 2000) {
      g_lastBus = now;
      g_state.bus24V = g_scaleRough.readBusVoltage(cfg::ADS_MUX_24V, cfg::DIV_24V);
      g_state.bus48V = g_scaleRough.readBusVoltage(cfg::ADS_MUX_48V, cfg::DIV_48V);
    }

    // 远程指令'''
new_ctrl = '''void controlTask(void*) {
  uint32_t last = millis();
  for (;;) {
    const uint32_t now = millis();

    g_io.update(now);
    g_safety.update(now);

    // 远程指令'''
assert old_ctrl in s
s = s.replace(old_ctrl, new_ctrl)
old_snap = '''    // 状态快照
    g_state.roughKg = g_scaleRough.kg();
    g_state.fineKg = g_scaleFine.kg();
    g_state.weightStable = g_scaleRough.stable() && g_scaleFine.stable();
    g_state.estopOk'''
new_snap = '''    // 状态快照
    g_state.estopOk'''
assert old_snap in s
s = s.replace(old_snap, new_snap)
old_hmi = '''    // 本地屏：重量与状态
    static uint32_t lastHmi = 0;
    if (now - lastHmi > 500) {
      lastHmi = now;
      g_hmi.setValue("n_rough", int32_t(g_state.roughKg * 10));
      g_hmi.setValue("n_fine", int32_t(g_state.fineKg * 10));
      g_hmi.setText("t_state", g_feeding.stateName());
      g_hmi.setValue("n_fault", int32_t(g_state.faults));
    }'''
new_hmi = '''    // 本地屏：上料时长目标（复用原 n_rough/n_fine，单位 0.1 s）与状态
    static uint32_t lastHmi = 0;
    if (now - lastHmi > 500) {
      lastHmi = now;
      g_hmi.setValue("n_rough", int32_t(g_state.targetRoughMs / 100));
      g_hmi.setValue("n_fine", int32_t(g_state.targetFineMs / 100));
      g_hmi.setText("t_state", g_feeding.stateName());
      g_hmi.setValue("n_fault", int32_t(g_state.faults));
    }'''
assert old_hmi in s
s = s.replace(old_hmi, new_hmi)
old_setup = '''  if (!g_ads.begin()) Serial.println("[ads] not found");
  g_scaleRough.begin();
  g_scaleFine.begin();

'''
assert old_setup in s
s = s.replace(old_setup, '')
p.write_text(s, encoding='utf-8')

p = base / 'src/net.h'
s = p.read_text(encoding='utf-8')
s = s.replace('''  MANUAL,
  CAL_TARE,
  CAL_SPAN,
};''', '''  MANUAL,
};''')
s = s.replace('''  int station = -1;
  float rough = -1.0f;
  float fine = -1.0f;
  bool on = false;
  float spanKg = 0.0f;   // CAL_SPAN 用
  uint32_t rxMs = 0;''', '''  int station = -1;
  float roughS = -1.0f;  // 粗料上料时长（秒）
  float fineS = -1.0f;   // 精料上料时长（秒）
  bool on = false;
  uint32_t rxMs = 0;''')
p.write_text(s, encoding='utf-8')

p = base / 'src/net.cpp'
s = p.read_text(encoding='utf-8')
s = s.replace('''  } else if (strcmp(cmd, "feed") == 0) {
    c.type = CmdType::FEED;
    c.station = doc["station"] | -1;
    c.rough = doc["rough"] | -1.0f;
    c.fine = doc["fine"] | -1.0f;
  }''', '''  } else if (strcmp(cmd, "feed") == 0) {
    c.type = CmdType::FEED;
    c.station = doc["station"] | -1;
    c.roughS = doc["rough_s"] | -1.0f;
    c.fineS = doc["fine_s"] | -1.0f;
  }''')
s = s.replace('''  else if (strcmp(cmd, "tare") == 0) { c.type = CmdType::CAL_TARE; }
  else if (strcmp(cmd, "cal_span") == 0) { c.type = CmdType::CAL_SPAN; c.spanKg = doc["kg"] | 0.0f; }
''', '')
s = s.replace('''  doc["rough"] = st.roughKg;
  doc["fine"] = st.fineKg;
  doc["targetR"] = st.targetRoughKg;
  doc["targetF"] = st.targetFineKg;
  doc["bus24"] = st.bus24V;
  doc["bus48"] = st.bus48V;''', '''  doc["rough_s"] = st.targetRoughMs / 1000.0f;
  doc["fine_s"] = st.targetFineMs / 1000.0f;
  doc["done_rough_s"] = st.doneRoughMs / 1000.0f;
  doc["done_fine_s"] = st.doneFineMs / 1000.0f;''')
p.write_text(s, encoding='utf-8')

p = base / 'src/sd_log.h'
s = p.read_text(encoding='utf-8')
s = s.replace('void logFeed(uint8_t station, float rough, float fine, const char* result);',
              'void logFeed(uint8_t station, uint32_t roughMs, uint32_t fineMs, const char* result);')
p.write_text(s, encoding='utf-8')

p = base / 'src/sd_log.cpp'
s = p.read_text(encoding='utf-8')
s = s.replace('''    file_.println("time,event,mode,station,state,rough_kg,fine_kg,rough_done,fine_done,"
                  "bus24,bus48,faults,drive_l,drive_r");''', '''    file_.println("time,event,mode,station,state,target_rough_s,target_fine_s,"
                  "done_rough_s,done_fine_s,faults,drive_l,drive_r");''')
s = s.replace('''  snprintf(line, sizeof(line), "%s,state,%u,%u,%u,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,0x%08lX,%.0f,%.0f",
           ts, st.mode, st.station, st.feedState, st.roughKg, st.fineKg, st.doneRoughKg,
           st.doneFineKg, st.bus24V, st.bus48V, (unsigned long)st.faults, st.driveLeftPct,
           st.driveRightPct);''', '''  snprintf(line, sizeof(line), "%s,state,%u,%u,%u,%.1f,%.1f,%.1f,%.1f,0x%08lX,%.0f,%.0f",
           ts, st.mode, st.station, st.feedState, st.targetRoughMs / 1000.0f,
           st.targetFineMs / 1000.0f, st.doneRoughMs / 1000.0f, st.doneFineMs / 1000.0f,
           (unsigned long)st.faults, st.driveLeftPct, st.driveRightPct);''')
s = s.replace('''void SdLog::logFeed(uint8_t station, float rough, float fine, const char* result) {
  if (!ok_) return;
  char ts[24];
  nowString(ts, sizeof(ts));
  char line[140];
  snprintf(line, sizeof(line), "%s,feed,%u,%.2f,%.2f,%s", ts, station, rough, fine, result);
  writeLine(line);
}''', '''void SdLog::logFeed(uint8_t station, uint32_t roughMs, uint32_t fineMs, const char* result) {
  if (!ok_) return;
  char ts[24];
  nowString(ts, sizeof(ts));
  char line[140];
  snprintf(line, sizeof(line), "%s,feed,%u,%.1f,%.1f,%s", ts, station, roughMs / 1000.0f,
           fineMs / 1000.0f, result);
  writeLine(line);
}''')
p.write_text(s, encoding='utf-8')
print('patched')

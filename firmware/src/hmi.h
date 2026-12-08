// 淘晶驰 Nextion 串口屏（UART1）：状态显示 + 本地面板操作
#pragma once

#include <Arduino.h>

class Hmi {
 public:
  void begin();
  // 发送 Nextion 指令（自动追加 0xFF 0xFF 0xFF）
  void cmd(const char* text);
  void setText(const char* obj, const char* text);
  void setValue(const char* obj, int32_t v);

  // 轮询：返回被按下的组件 id（0 表示无），并更新 page
  void poll();
  uint8_t page() const { return page_; }
  uint8_t lastTouch() const { return touch_; }
  void clearTouch() { touch_ = 0; }

 private:
  uint8_t page_ = 0;
  uint8_t touch_ = 0;
  uint8_t buf_[16];
  uint8_t len_ = 0;
};

extern Hmi g_hmi;

#include "hmi.h"

#include "board_pins.h"

Hmi g_hmi;

void Hmi::begin() { Serial1.begin(115200, SERIAL_8N1, pin::HMI_RX, pin::HMI_TX); }

void Hmi::cmd(const char* text) {
  Serial1.print(text);
  Serial1.write(0xFF);
  Serial1.write(0xFF);
  Serial1.write(0xFF);
}

void Hmi::setText(const char* obj, const char* text) {
  Serial1.print(obj);
  Serial1.print("=\"");
  Serial1.print(text);
  Serial1.print('"');
  Serial1.write(0xFF);
  Serial1.write(0xFF);
  Serial1.write(0xFF);
}

void Hmi::setValue(const char* obj, int32_t v) {
  Serial1.print(obj);
  Serial1.print('=');
  Serial1.print(v);
  Serial1.write(0xFF);
  Serial1.write(0xFF);
  Serial1.write(0xFF);
}

void Hmi::poll() {
  while (Serial1.available()) {
    const uint8_t b = uint8_t(Serial1.read());
    if (len_ < sizeof(buf_)) buf_[len_++] = b;
    // 事件以 0xFF 0xFF 0xFF 结束
    if (len_ >= 3 && buf_[len_ - 1] == 0xFF && buf_[len_ - 2] == 0xFF && buf_[len_ - 3] == 0xFF) {
      if (len_ >= 4 && buf_[0] == 0x65) {  // 页面切换
        page_ = buf_[1];
      } else if (len_ >= 7 && buf_[0] == 0x67 && buf_[1] == 0x01) {  // 触摸释放
        page_ = buf_[2];
        touch_ = buf_[3];
      }
      len_ = 0;
    }
  }
}

# TinyGo 0.45：用 Go 写一块 ESP32-P4，串口真能出字吗？

## 想法

- 抖音标题：这行 Go 能从 ESP32-P4 的串口打出来吗？
- 为什么现在讲：TinyGo 0.45.0 于 12 月 2 日 06:17（Asia/Taipei）发布，加入初步 ESP32-P4 支持。
- 入选依据：12 月 2 日约 18:02（Asia/Taipei），Hacker News 官方接口记录 157 分、14 条评论。熟悉 Go 的创客可以用熟悉的语法尽快做原型。要依赖复杂外设或长期维护时，用板厂推荐的 ESP-IDF 可以先获得更完整的资料、调试和示例。
- 评论区问题：你最近一次做 ESP32 原型，耗时最多的是写逻辑还是调外设？如果只做串口和传感器，你会试 TinyGo 吗？

## 事实和出处

- 0.45.0 的发布说明把 ESP32-P4 明确标为初步支持，条目列有 USB serial、PSRAM、I²C、SPI 等，新增目标板 Waveshare ESP32-P4-NANO 和 Elecrow CrowPanel ESP32-P4 10.1。列出的芯片支持项目不代表每款板子的所有外设都适配。
- Waveshare 文档的 Hardware Description 标出板载 Type-C 可连接 USB 转 UART，用于刷固件和看串口日志。具体烧录和运行表现以现场记录为准。
- [TinyGo 发布](https://github.com/tinygo-org/tinygo/releases/tag/v0.45.0) · [Waveshare 板卡文档](https://docs.waveshare.com/ESP32-P4-NANO) · [Hacker News 讨论](https://news.ycombinator.com/item?id=50724771) · [Hacker News 官方数据](https://hacker-news.firebaseio.com/v0/item/50724771.json)

## 素材

[镜头素材和取景点](README.md) · [参考口播和分镜](script.md)

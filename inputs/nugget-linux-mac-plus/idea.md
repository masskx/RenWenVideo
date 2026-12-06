# 4 MB 的老 Mac，一张软盘能跑 Linux，两张才有桌面

## 想法

- 观众记住一件事：极小的硬件也能跑新内核，条件是肯删功能，还要专门适配老机器。
- 入选依据：12 月 6 日 08:37（台北时间）进入 Hacker News 讨论，本轮 18:00 后查询到 132 分、37 条评论。作者 11 月 30 日已公开演示，本轮的时效来自讨论重新升温。适合古董电脑玩家和爱折腾旧手机、旧电脑的观众。可讨论保留原貌与换系统延长使用的取舍。 [Hacker News 讨论](https://news.ycombinator.com/item?id=50779630) · [官方计数接口](https://hacker-news.firebaseio.com/v0/item/50779630.json) · [作者实机视频](https://www.youtube.com/watch?v=66Vu42qfWV4)
- 前三秒：用纸板做两张软盘道具。第一张滑进自制老电脑边框，出现命令行；第二张拍在桌面，画面马上切出窗口和鼠标。全程标「启动流程示意」，录到实际启动再换对应镜头。

## 事实和出处

- 作者 Action Retro 的文档列出 Motorola 68000、7.83 MHz、无内存管理单元、4 MB 内存。项目构建基于 Linux 7.3.5，并应用专门的 Mac Plus 补丁。 [项目说明](https://github.com/ActionRetro/nugget-linux#readme)
- 一张 800K 软盘能进入 BusyBox 命令行，这一方案无联网功能。双盘方案有图形桌面和网络支持，实机联网需要合适的网卡或串口连接。 [磁盘与硬件要求](https://github.com/ActionRetro/nugget-linux#the-disks)
- 仓库提供 MAME 模拟器用的构建选项。作者自有代码采用 GPL-2.0，其他代码各有许可。 [构建说明](https://github.com/ActionRetro/nugget-linux#building) · [许可说明](https://github.com/ActionRetro/nugget-linux#license)

## 素材和限制

- 情况 C。优先道具和自绘窗口，具备合规自有 ROM 时可自录模拟启动，标注「模拟器」。详见 [素材清单](README.md)。
- 不推断其他型号受支持，也不把打补丁的结果说成上游默认就能启动。项目代码许可不等于第三方视频、苹果 ROM、字体和画面素材的转载许可。
- 评论区问题：「你手里哪台旧设备还在开机？你是留着原系统，还是换了系统继续用？现在拿它做什么？」

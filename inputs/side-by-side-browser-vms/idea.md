# 一个标签页里，跑三个真浏览器

## 想法

- 观众记住一件事：Side by Side 在网页标签页里运行 Linux 虚拟机，让 Firefox、Chromium 和 Epiphany 同时打开同一网址，可以并排看真实浏览器如何渲染。
- 为什么现在拍：作者 michidk 在 11 月 26 日 23:00（UTC+8）发 Show HN。11 月 27 日 10:00 简报记录到该帖 112 票、26 条评论。11 月 29 日 16:03（UTC+8）用 HN 接口复核为 153 票、34 条评论，补采数据晚于例行窗口。平台是 Hacker News，按此作为海外开发者的传播证据。 [作者发布帖](https://news.ycombinator.com/item?id=50656036) · [HN 接口](https://hacker-news.firebaseio.com/v0/item/50656036.json)
- 入选依据为热度与讨论价值。国内前端、独立开发者和用 AI 写网页的观众有具体取舍：一次开齐看实际效果，还是为少见问题才开多浏览器，省下启动时间和内存？
- 评论区问题：你上一次在哪个浏览器遇到过页面样式问题？当时先在本机打开测试，还是直接用了远程测试工具？

## 事实和出处

- 项目开源并提供在线演示。默认三个引擎为 Gecko、Blink 和 WebKit，浏览器运行在各自的 Linux 虚拟机中。Epiphany 用 WebKit，可帮忙排查部分渲染差异。 [项目文档](https://github.com/michidk/sidebyside#use-it) · [官方演示](https://michidk.github.io/sidebyside/)
- 据作者文档，默认三个浏览器首次需 1–3 分钟下载约 800 MiB，三个窗口约占 6 GiB 内存，推荐用至少有 8 GiB 内存的桌面电脑。 [作者限制说明](https://github.com/michidk/sidebyside#limits)
- 抖音、B 站相关互动未核实。若三栏画面实际一致，保留一致结果，用三种引擎并列作为反差。

## 素材

[素材清单](README.md)提供可取景的公开演示、屏录准备和原创备选。[参考口播与分镜](script.md)含镜头时间。

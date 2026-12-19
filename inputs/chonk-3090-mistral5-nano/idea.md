# 一张 3090 跑 950 亿参数，电脑内存要留多少？

## 想法

- 让准备升级本地 AI 电脑的人看懂，单卡装不下全部模型时，可以让主机内存帮忙。换更大显存还是加内存，取决于常用任务的上下文和能接受的等待时间。
- 为什么现在拍：作者 V3sr 在 12 月 19 日 03:57（UTC+8）发 Show HN，随后贴出 v1.1 的长输入复测。12 月 19 日约 18:06（UTC+8），Hacker News 官方接口显示 304 分、93 条评论。
- 和仓库已有 [Mistral Large 4 成片](../../douyin/mistral-large4-open-weights/) 的区别：此处讲 Mistral 5 Nano 的单卡运行方式和实际配置取舍。
- 前三秒：一张印着「24 GB 显存」的显卡卡片，上面压一摞写「950 亿参数」的卡。装不下时一部分滑进「系统内存」槽。上屏标「原理示意」。

## 事实和出处

- Show HN 标题的 107.9 个词元/秒是作者报告。项目 README 在另一轮 Linux 测试中报告，在单张 RTX 3090 上处理 4,096 个输入词元后，量化版本 NemoChonk-Nano-95B-A7B 的输出速度为每秒 108.2 个词元。跑分使用 MTP-2（先猜后验的生成加速），主模型文件约 49.7 GiB。词元是模型切出来的一小段文字，数字不能直接换成每秒汉字数。[Show HN 原帖](https://news.ycombinator.com/item?id=50956530) · [作者跑分与条件](https://github.com/V3sr/chonk.cpp#single-gpu-benchmarks)
- 作者项目对 24 GB 显存档建议搭配至少 64 GB 系统内存。常用的模型子模块留在显存，其余可从内存调取；系统内存建议与该次机器的实际配置分开说。Windows 同机 32K 输入测试公布的是另一组数字，生成速度约 79.3 词元/秒，保留场景标签避免混用。[硬件要求](https://github.com/V3sr/chonk.cpp#hardware-requirements) · [同机跑分](https://github.com/V3sr/chonk.cpp#controlled-same-host-speedups)
- 评论区问题：你跑本地模型时，最先遇到的是显存装不下、系统内存告急，还是长文等太久？哪次任务让你决定换配置？

## 素材

README 提供桌拍示意和数值卡的取景点。约 43 秒。测试数字只标为作者数据。

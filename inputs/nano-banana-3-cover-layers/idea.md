# 只有一张 PNG，AI 能把旧封面拆开改字吗？

## 想法

- **要讲的一件事**：拿不到源文件时，先用 AI 重建图层也许能省重做的时间。要交付，就得同时检查改过的字和原本没要求改的细节。
- **为什么现在讲**：Google DeepMind 于当地 12 月 8 日介绍 Nano Banana 3，Hacker News 发布帖进入本轮 24 小时窗口。此前仓库的百灵素材讲立绘部件，百度素材讲图标路径。这一题对应 Google 的新发布，验收的是中文标题能否继续编辑，以及移动它之后露出来的背景靠不靠谱。
- **入选依据**：Hacker News 在 2026-12-09 18:01（台北时间）为 1,071 分、506 条评论。对运营和剪辑师来说，临时更新旧稿可先拆再修。品牌细节要原样交付时，找源文件或手工还原更容易验收。[讨论](https://news.ycombinator.com/item?id=50810966)
- **评论区问题**：你上次拿到一张只有 PNG 的旧封面，最难还原的是字体、人物边缘，还是被字盖住的背景？最后怎么改的？

## 事实和出处

- Google 展示了把平面图拆成背景、物体和文字等图层，也说明模型会补出被挡住的区域。这个区域没有可供校对的原始像素时，成片应明确是模型补画。[发布与演示](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/)
- 官方明确提到可在 Gemini API 或 Google Flow 请求 SVG 输出，文字可以在矢量文件里继续编辑。不同入口功能有差异，录制前确认实际菜单及输出格式。[功能说明](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/)

## 素材

按 [取景清单](README.md) 自制与自录。实测结果待录制，示意画面全程标「拆层示意」。

# Amazon Ergo：626 GB 的开放权重，你会下到本地吗？

## 想法

- 抖音标题：权重开放了，为什么一张 24 GB 显卡装不下？
- 为什么现在讲：Amazon 于 12 月 1 日在 re:Invent 发布面向编程和智能体的 Ergo，同时公开权重。
- 入选依据：12 月 2 日约 18:02（Asia/Taipei）调用 Hacker News 官方接口，页面记录 1,479 分、594 条评论。这个讨论量来自 Hacker News。国内观众可结合自己的独显、云账单和公司代码数据要求讨论。临时使用可按需调用服务。需要掌握部署或数据流向的团队可能愿意承担配硬件和搭服务的成本。
- 评论区问题：你用 AI 改公司代码时，哪些文件必须留在本地？你会为这类任务加显存、用更小的本地模型，还是走公司批准的云服务？

## 事实和出处

- 官方模型卡标明 1.1 万亿总参数，每个词元约激活 550 亿个参数。Files 页面显示主仓库 626 GB，列有低精度权重分片。626 GB 是文件页列示体积，24 GB 只是单卡显存的示例。实际部署所需资源取决于量化、分片、卸载方式和上下文等。
- 权重采用 Amazon 自有的 Ergo Open Weight License。许可正文适用于模型权重。官网与文件页素材的转载许可未核实。
- [Amazon 发布](https://www.aboutamazon.com/amazon-ergo) · [官方模型卡](https://huggingface.co/Amazon-FMR/Ergo) · [文件页](https://huggingface.co/Amazon-FMR/Ergo/tree/main) · [模型许可](https://huggingface.co/Amazon-FMR/Ergo/blob/main/LICENSE.md)
- [Hacker News 讨论](https://news.ycombinator.com/item?id=50718402) · [Hacker News 官方数据](https://hacker-news.firebaseio.com/v0/item/50718402.json)

## 素材

[镜头素材和取景点](README.md) · [参考口播和分镜](script.md)

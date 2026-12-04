# 千问 4 本地跑，首字要等多久？

## 想法

- 核心看点是两只表。首字等待决定回得快不快，后段生成速度决定刷字快不快，整机内存会影响能不能跑。
- 为什么现在讲：12 月 4 日可下载 Qwen4-35B-A3B 开放权重，llama.cpp 的模型支持也已并入主分支。时间依据是当天的公开模型卡、10:12（UTC+8）的社区帖和上游合并记录。未用模型条目创建时间推断发布时刻。[Qwen 团队模型卡](https://huggingface.co/Qwen/Qwen4-35B-A3B) · [魔搭模型卡](https://modelscope.cn/models/Qwen/Qwen4-35B-A3B) · [llama.cpp 合并记录](https://github.com/ggml-org/llama.cpp/pull/33626)
- 入选依据同时包含热度与取舍。Hacker News 模型发布讨论于 12 月 4 日 18:09（UTC+8）观察到 702 分、159 条评论。这个议题对应国内做字幕、摘要或处理内部文件的观众：本地跑能让文件留在机器上，在线方案省去配机器和维护的时间。抖音和 B 站互动量未核实。[Hacker News 讨论](https://news.ycombinator.com/item?id=50755448) · [官方计数接口](https://hacker-news.firebaseio.com/v0/item/50755448.json)

## 事实和出处

- Qwen 发布模型权重，模型卡的权重许可为 Apache 2.0。35B 是 SGLang 表中约 350 亿的总参数口径，约 3B 是每步激活的量。按 SGLang 的部署文档，权重体积还要计入 PLE 嵌入表，运行另需缓存和工作空间。[模型元数据](https://huggingface.co/api/models/Qwen/Qwen4-35B-A3B) · [SGLang 部署文档 §1](https://github.com/sgl-project/sglang/blob/main/docs/cookbook/autoregressive/Qwen/Qwen4-35B-A3B.mdx#1-model-introduction)
- 据 SGLang，其 §2.7 一组桌面 RTX 5090 测试使用 NVFP4 并把 PLE 表放进主机内存。该组中位首词元延迟 1.381 秒，端到端输出吞吐约 248.74 词元/秒，峰值显存 27.72 GiB。输入为合成样本，数字仅用于这一组配置的口径解释。端到端吞吐包括输入处理；两只表的演示要等待实际输出再填。「词元」是模型处理的一段文字，长度不总等于一个汉字。[SGLang 部署文档 §2.7](https://github.com/sgl-project/sglang/blob/main/docs/cookbook/autoregressive/Qwen/Qwen4-35B-A3B.mdx)
- 同一文档 §2.8 的 16 GB 显存加 64 GB 主机内存方案标明实验性，实体 16 GB 显卡仍待验证。约 101.62 词元/秒初测在 96 GB RTX PRO 6000 上做，不能写成 16 GB 卡实测。[SGLang 部署文档 §2.8](https://github.com/sgl-project/sglang/blob/main/docs/cookbook/autoregressive/Qwen/Qwen4-35B-A3B.mdx#28-paged-experts-on-a-16-gb-gpu-experimental)

## 素材

- 详见 [素材清单](README.md) 和 [参考口播与分镜](script.md)。本素材包引用开发团队数据，未自行跑分。
- 评论区问题：「你现在有什么配置？哪份东西你宁愿在本机多等一会儿，也不想发到线上？」

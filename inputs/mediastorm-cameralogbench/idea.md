# 同一段灰片，AI 能猜出该用哪种色彩还原吗？

## 想法

- 对做剪辑、手机拍 Log 和接外包素材的人，灰片套错转换就会当场变色。上来让观众在同一画面里选左右，再交代为什么这题连 AI 也容易猜错。
- 论文 11 月 24 日首发，影视飓风团队的项目仓库记载 11 月 25 日开放该子集，11 月 30 日提交到 Hugging Face 每日论文，构成当日传播线索。按可讨论性入选。 【[论文版本记录](https://arxiv.org/abs/2611.32172) · [发布记录](https://github.com/MediaStorm-Tech/MediaStormBench) · [当日发布帖](https://huggingface.co/papers/2611.32172)】
- 两种做法是赶交付时先试最常用的转换做预览，或者先找原片及相机设置，确认曲线和色域再批量转换。评论区问「你接到过来源不明的灰片吗？当时先问拍摄的人，还是先试转换？最后怎么确认的？」。

## 事实和出处

- Log 把更大的明暗范围压进记录值。该基准只给视频画面、去掉拍摄元数据，考模型识别素材的 Log 编码。团队在 11 个模型上的实拍测试里，准确率只略高于始终选最常见曲线的基线。这个结论限于该基准的任务和测试条件。 【[论文](https://arxiv.org/abs/2611.32172)】
- 仓库列出的真实 Log 素材有 330 段，来自 20 台相机机身，覆盖 12 条官方曲线。评测代码为 Apache 2.0，数据集另用 CC BY-NC 4.0。 【[代码仓库](https://github.com/MediaStorm-Tech/MediaStormBench) · [数据卡](https://huggingface.co/datasets/mediatech-tech/MediaStormBench)】

## 素材

- 情况 C。以自摄对照为主，明确是调色示例。见 [素材清单](README.md) 与 [参考分镜](script.md)。

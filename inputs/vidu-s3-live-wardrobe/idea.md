# 直播里抬个手，衣服能跟着动作换吗？

## 想法

- 观众记住一件事：直播换装得同时过动作、边缘和延迟三关。
- 为什么现在讲：生数科技团队公开了 Vidu S3 的代码与权重入口。官仓 12 月 7 日 22:26（UTC+8）添加魔搭入口，模型卡列出实时视频编辑权重。12 月 8 日 18:01:40（UTC+8），Hugging Face 模型接口显示 193 个赞。 [仓库更新](https://github.com/shengshu-ai/Vidu-S3/commit/8bbc0e7fa769264212d85b4ab2eb1d3572b6bf85) · [平台计数](https://huggingface.co/api/models/GensPI/Vidu-S3)
- 入选依据：服装主播在意画面有没有把商品颜色、袖口和布料拍准，娱乐直播更在意切换效果与互动速度。前者保留实拍，后者可能接受标明为特效的处理。
- 前三秒：左原画右编辑，两边都在抬同一只手。第 2 秒停在手掌经过袖口的一帧，分别框出袖边。若无可用实测或已获授权的演示，拍两段同机位、同动作的实景换衣，画面常驻「手动模拟」，用来说明判定位置。
- 评论区：「你看服装直播时，哪一个细节最影响下单：颜色、袖口版型，还是抬手时的褶皱？说一件你踩过坑的衣服。」

## 事实和出处

- Editing 能对摄像头或已录视频做文字／参考图引导的编辑。Avatar 是另一个任务。本片聚焦 Editing。团队的实时 1080p 说明对应多张消费级 GPU 条件。 [代码与说明](https://github.com/shengshu-ai/Vidu-S3) · [技术报告](https://arxiv.org/abs/2612.05429)
- Editing 有 Pro 与 Mini 权重，采用团队社区模型许可。许可列明欧盟、英国、美国和韩国为排除地区，超出条款范围须另获书面授权。获取依赖组件可能需要单独接受访问条款。 [模型卡](https://huggingface.co/GensPI/Vidu-S3) · [魔搭入口](https://modelscope.cn/models/GensPI/Vidu-S3) · [项目许可](https://github.com/shengshu-ai/Vidu-S3/blob/main/LICENSE)

## 素材和限制

- 情况 C。[镜头与取景清单](README.md)。未在本轮跑模型。官方演示、实际自测、手动示意分别标注。约 40 秒。

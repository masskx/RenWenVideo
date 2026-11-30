# 同一个文件改了两处，怎么只提交修复那一处？

## 想法

- 给写代码或用 AI 改代码的人看。把需要回滚的修复与顺手改的文案放在同一文件，现场只交其中一处，让观众看到提交到底带走了什么。
- lazygitGo v1.31.0 于 11 月 30 日 15:40（台北时间）发布，更新说明写明简化键盘暂存和提交流程。逐行暂存是项目已有功能。 【[更新说明](https://github.com/FleetingEcho/lazygitGo/releases/tag/v1.31.0) · [项目文档](https://github.com/FleetingEcho/lazygitGo#commit-exactly-what-you-mean)】
- 两种合理做法是按目的拆开可独立验证的改动，或者把互相依赖的改动一起提交。评论区问「你上次让 AI 改代码时，哪些顺手改动被你留到下一次提交？」。按具体讨论价值入选。

## 事实和出处

- 项目文档说明可选择差异里的行或范围进行暂存。暂存的意思是把选中的内容放进下一次提交的清单。项目许可为 MIT，发布页提供 Windows、macOS 与 Linux 构建。 【[项目文档](https://github.com/FleetingEcho/lazygitGo) · [发布页](https://github.com/FleetingEcho/lazygitGo/releases/tag/v1.31.0)】

## 素材

- 情况 C。自建最小示例仓库录屏，录制与复核步骤见 [素材清单](README.md)，画面顺序见 [参考分镜](script.md)。

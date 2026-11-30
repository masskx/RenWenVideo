# 逐行暂存素材清单

| 镜头 | 自录及取景位置 | 来源和使用限制 |
|---|---|---|
| 1、2 | 建一个临时本地 Git 仓库。在同一文本文件两处相隔至少八行的位置分别改「timeout=0」为「timeout=30」和「title=Demo」为「title=Weekend demo」。两处改动之间保留至少八行原内容，便于录屏区分。在 Changes 里点击第一处删除行，Shift 点击该处新增行，按 m 从选择菜单执行暂存。只框住修复对应的那一删一加。 | 案例文本由制作方自建。客户端作者 FleetingEcho，代码 [MIT](https://github.com/FleetingEcho/lazygitGo/blob/main/LICENSE)，操作参考 [项目文档](https://github.com/FleetingEcho/lazygitGo#commit-exactly-what-you-mean)。自录时用独立示例仓库，关闭通知，隐藏本地用户名和路径。 |
| 3 | 点开已暂存和未暂存区域，或分两屏录终端。提交前用 git diff --cached 验证暂存只有 timeout，用 git diff 验证 title 仍在工作区。 | 制作方自录，不连接远端、不展示真实项目。 |
| 4 | 自绘两张卡「修复超时」「更新标题」分开，再把两张写有互相依赖改动的示意卡合到一起。 | 制作方自制，可直接录制，不使用第三方截图。 |

图形界面尚未实录。按 [v1.31.0 更新说明](https://github.com/FleetingEcho/lazygitGo/releases/tag/v1.31.0) 与项目文档制作，录制前用终端复核示例。

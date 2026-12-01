# 百度 Unlimited-SVG：只有一张 PNG，能把图标的一个角拖圆吗？

## 想法

- 抖音标题：只有 PNG，想改图标一处，还得从头描吗？
- 想让观众记住的一件事：转成 SVG 只是第一步，能单独改路径、保住细节才省返工。
- 为什么现在讲：百度项目的 Release 栏记录 2026 年 12 月 1 日发布，提供推理代码，模型权重已在魔搭开放。设计师、运营和独立开发者碰到遗失源文件的图标时，可以用同一张图复现这个问题。
- 入选依据：图标改稿时，快速生成一个能拖动的轮廓可以省时间。小字、细线或品牌轮廓不能走样时，手动重绘的返工更可控。两种选择用同一张自制试图就能比较。未核实抖音或 B 站互动量。
- 评论区问题：你上次只拿到 PNG 又必须改图时，最后是自己描、找原文件，还是用工具转？卡住你的细节是什么？

## 事实和出处

- 百度把 Unlimited-SVG 定位为将输入图像重绘为结构化、可编辑 SVG 的模型。官方推理示例用 2048 × 2048 全图输入，列出 x86-64 Linux 和支持 BF16 的 NVIDIA GPU 条件。[百度项目 README](https://github.com/baidu/Unlimited-SVG#readme)
- 12 月 1 日的发布记录同时指向魔搭模型。仓库代码标为 MIT。[发布记录](https://github.com/baidu/Unlimited-SVG#release) · [魔搭模型](https://modelscope.cn/models/baidu/Unlimited-SVG) · [代码许可](https://github.com/baidu/Unlimited-SVG/blob/main/LICENSE)

## 素材

取景动作与出处见 [素材清单](README.md)，参考口播和分镜见 [script.md](script.md)。自绘图标只用于出题和示意。实际成片中的模型输出、误差与耗时以现场录屏为准。

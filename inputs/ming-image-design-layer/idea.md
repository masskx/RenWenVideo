# ming-image-design-layer：一张立绘，能只动翅膀吗？

## 想法

- **首选标题**：只给一张立绘，AI 能把翅膀单独拆出来吗？
- **想让观众记住的一件事**：自动拆层能帮二维动画师拿到可单独编辑的部件，能省多少工取决于叠压部位还要补多少边。
- **为什么现在讲**：蚂蚁百灵在 12 月 2 日晚通过 Ant Ling 账号发出开源公告。官方模型卡公开权重、推理方法和样例。权重仓库的建立时间早于这次公告，权重首次公开时刻未确认。[团队公告](https://x.com/AntLingAGI/status/2128099860029259904) · [官方模型卡](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer)
- **入选依据**：12 月 3 日约 18:03（台北时间），Hugging Face 模型卡有 66 个赞。立绘作者、动效剪辑师做草稿可以先拆再修，交付时也可能因遮挡、发丝或透明边缘而选择手工分层。这个区别可拿同一张自有立绘拍给观众看。[模型卡](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer)
- **评论区问题**：你上次给立绘做动画，哪个部件最难拆？如果 AI 先拆一遍，你会先检查哪里？

## 事实和出处

- 0.2 版增加按人体和服饰部件拆层，以及按选框提取前景对象。独立结果保存为带透明通道的 PNG。模型按任务给出图层，图层数会随输入要求变化。[模型卡 Quick Start 与 Gallery](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer)
- 模型卡标注 MIT，附推理仓库，另有作者维护的在线演示入口。模型卡列出的已验证部署配置为单块 80 GiB CUDA 显卡。[官方模型卡](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer) · [作者演示](https://huggingface.co/spaces/inclusionAI/Ming-Image-0.2-Design-Layer)

## 素材

- 使用自有立绘做模型录屏，或手动拆层做原理示意。取景与许可见 [README.md](README.md)，参考口播与分镜见 [script.md](script.md)。

## 限制

- 演示入口已核对，模型推理和拆层质量本轮未实测。手动制作的画面全程标注「拆层示意」。检查遮挡处与透明边缘后再描述实拍结果。

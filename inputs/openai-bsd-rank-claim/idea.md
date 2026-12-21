# openai-bsd-rank-claim：AI 交来 896 页手稿，BSD 猜想这次算解了吗？

## 想法

- 让刷到“AI 攻克千禧年数学难题”的人，30 秒内看懂三件事：OpenAI 交了什么、MIT 教授的 48 项 Lean 检查到底查了什么、为什么克雷研究所官网仍写着「未解决」。既不泼冷水，也不替它提前颁奖。
- 为什么现在拍：12 月 19 日至 20 日，OpenAI 在 `openai/math` 仓库公开 family 386 的四篇手稿与 Lean 形式化，PR #10 于 12 月 20 日 01:19 UTC 合并。同一天，MIT 数学家 Andrew Sutherland 的独立检查页更新：6 项陈述、8 项检查各一组，**48 项全部通过**；截至 12 月 21 日本轮观察，克雷数学研究所官网的 BSD 页面仍标「Unsolved」。中文 AI 日报与海外媒体从 20 日起集中跟进，机器检查结果和「仍算未解」形成天然反差。
- 和仓库已有选题的区别：`inputs/` 与 `douyin/` 里目前没有 BSD、OpenAI 数学证明或千禧年难题相关选题；与 12 月 21 日 16:00 简报里的 DeepSeek 代码重构榜无关。不是把旧闻重发，而是补上过去 24 小时中文简报漏掉的这一条大新闻。
- 你觉得有意思 / 反常识的地方：一篇 896 页的数学论文，最硬的背书居然是 48 项机器检查；可机器全过了，奖章却没动。数学证明的「可信」和「被学界接受」不是同一件事。
- 想要的感觉：克制的硬核科技新闻，像在黑板前拆一张刚贴出来的预印本；最后把判断留给观众。

## 事实和出处

- **OpenAI 说了什么**：`openai/math` 仓库 README 写明，仓库中的手稿由一个未公开名称的 OpenAI 内部模型产出。`history.md` 的 2026-12-19 条目列出 family 386 的四篇手稿，主论文题为 *On the Birch and Swinnerton-Dyer Conjecture for elliptic curves over ℚ*。主结果：对有理数域 ℚ 上每条椭圆曲线 E，E(ℚ) 的秩等于 L(E,s) 在 s=1 处的零点阶；论文 README 明确说，**一般情形下首项系数仍未确定**。[仓库 README](https://github.com/openai/math) · [history.md](https://github.com/openai/math/blob/main/history.md) · [主论文 README](https://github.com/openai/math/blob/main/preprints/On-the-Birch-and-Swinnerton-Dyer-Conjecture-for-elliptic-curves-over-Q-December-19-2026/README.md) · [论文 PDF](https://github.com/openai/math/blob/main/preprints/On-the-Birch-and-Swinnerton-Dyer-Conjecture-for-elliptic-curves-over-Q-December-19-2026/paper.pdf)
- **规模**：PR #10「Add December 19 mathematics manuscripts and Lean formalizations」创建于 2026-12-20 01:18:51 UTC，01:19:36 UTC 合并；GitHub 接口显示改动 23,659 个文件、新增 3,761,776 行。多家核对报道称新增 23,624 个文件中约 23,600 个是 Lean 源文件，主论文 896 页。[PR #10](https://github.com/openai/math/pull/10) · [MIT 检查页](https://math.mit.edu/~drew/openai-bsd/)（页面注明检查针对 commit 25d68c071b48）
- **独立检查核查了什么**：MIT 的 Andrew Sutherland（与 Claude Code 协作）在页面写明：在隔离机器上检查 6 项挑战，每项 8 次，**48/48 通过**，只用到 Lean 的三条标准公理 `propext`、`Classical.choice`、`Quot.sound`。6 项包括弱 BSD（秩等式）、Tate–Shafarevich 群有限性、数域上阿贝尔簇的 Tate–Shafarevich 有限性、整体函数域上的完整 BSD 公式、正特征曲面因子的 Tate 猜想，以及从 BSD 证明中提取的椭圆曲线黎曼假设。检查的是 Lean 形式化陈述，不等于对 896 页自然语言论文的逐行审稿；更高对称幂的结果不在形式化内。[MIT 检查页，最后更新 2026-12-20 22:42 UTC](https://math.mit.edu/~drew/openai-bsd/)
- **奖项状态**：克雷数学研究所官网 BSD 页面在本轮 2026-12-21 观察时仍标注 **Unsolved**；论文尚未经同行评审，首项系数公式在一般情形未定，不能写成「BSD 已全部证完」或「已获千禧年大奖」。[克雷官网 BSD 页](https://claymath.org/millennium/birch-and-swinnerton-dyer-conjecture/)
- **热度（可核验）**：本轮 2026-12-21 约 18:25（UTC+8）观察，`openai/math` 仓库 GitHub 星标 **21,862**、Fork **2,159**（当时接口），许可证 Apache-2.0；Hacker News 讨论帖《The rank conjecture of Birch and Swinnerton-Dyer for elliptic curves over Q》（2026-12-20 00:59 UTC 提交）**380 分、289 条评论**（Algolia 快照）。海外科学媒体 Scientific American 12 月 20 日跟进。抖音、B 站相关热度与互动量本轮未核实，不作为热度引用。[HN 讨论](https://news.ycombinator.com/item?id=50972208) · [Scientific American 报道](https://www.scientificamerican.com/article/openai-solves-million-dollar-math-problem-the-birch-and-swinnerton-dyer-conjecture/)
- **口径提醒**：标题里的「解了吗」是提问，不能剪成「OpenAI 已经证明 BSD」；「已过检查」只能指 MIT 页列出的 6 项 Lean 陈述；「未评审、首项系数未定、克雷仍标未解决」必须保留。不把作者自述的模型内部细节当成独立结论。

## 可能标题

- 主推：**AI 交来 896 页手稿：BSD 猜想这次算解了吗？**
- 备选：**48 项机器检查全过，克雷官网却还写「未解决」**

## 前三秒具体画面

- `materials/01_hook_bsd.svg`：深蓝黑板底，左侧大字「896」滚到「896 页手稿」；右侧绿色圆章砸下「48 / 48」，MIT 教授独立检查字样亮起；下一拍琥珀色印章横穿：「克雷研究所：仍列未解决」。
- 口播同步：「AI 甩出 896 页手稿，说解了一个悬了 60 多年的数学难题。」（第一句 0.5 秒内开始；0–3 秒内听到数字和悬念）

## 评论区问题

- 主问题：**机器检查 48 项全过，但论文还没同行评审、首项系数也未定。你觉得这算不算「解出来了」？**
- 备用追问：如果以后数学证明都由 AI 来写、机器来查，你觉得数学家更该练什么？

## 素材

- 情况：以原创示意字卡为主，辅以可自录的公开网页，不依赖外部视频。
- 清单在 `README.md`：3 张原创 9:16 SVG 字卡放在 `materials/`；另外列出 4 个可直接在自己浏览器录屏的公开页面与出处、许可和打码说明。
- 品牌 / 配色：深蓝黑板与论文墨色为底，检查通过用绿色，未决状态用琥珀色；不采用 OpenAI 品牌标识做主视觉。

## 限制（可选）

- 时长：参考口播约 46–50 秒，≤ 60 秒。
- 必须说 / 不能说：必须说「据 OpenAI 仓库」「MIT 检查页」「克雷官网仍列未解决」「论文未经同行评审」；不能剪成「BSD 被完全证明」「拿了百万美元奖」「AI 取代数学家」。
- 合规提醒：教育科普向；不引导站外交易或下载无关程序；引用页面时保留署名、裁掉浏览器个人栏和账号信息。

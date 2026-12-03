# laravel-go-beta：给小团队做后台，你会试 Laravel Go 吗？

## 想法

- **标题**：Laravel 出了 Go 版。做一个带登录的后台，你会换吗？
- **想让观众记住的一件事**：Laravel Go 想把路由、登录和队列等常用能力一次给齐。做新后台时，可拿具体需求比较一体化框架和按需组装的成本。
- **为什么现在讲**：Taylor Otwell 在官网发了首个 Beta 的介绍，Starter Kit 的 v0.1.1 于 12 月 3 日 09:44（台北时间）发布，把开发命令里的 Go 进程重建工具换成 Air，并修正了几个示例问题。[首发公告](https://laravel.com/blog/introducing-laravel-for-go) · [v0.1.1](https://github.com/laravel/go/releases/tag/v0.1.1)
- **入选依据**：12 月 3 日约 18:03（台北时间），Hacker News 本帖 235 分、175 条评论。Go 后端和独立开发者可以讨论：小团队有登录和队列要交付时，愿意用现成约定加快搭建，还是沿用熟悉的库以便排障、维护和替换？[讨论原帖](https://news.ycombinator.com/item?id=50733083) · [官方数据](https://hacker-news.firebaseio.com/v0/item/50733083.json)
- **评论区问题**：你最近一个 Go 后台，登录和队列是怎么搭的？如果重做，哪部分你最愿意交给框架？

## 事实和出处

- Laravel Go 是开源全栈 Web 框架，处于 Beta，基于 Go 标准库的 HTTP 接口，集成登录认证、路由、数据库和后台队列等能力。[官方公告](https://laravel.com/blog/introducing-laravel-for-go) · [官方仓库](https://github.com/laravel/go)
- v0.1.1 是 `laravel/go` 项目的发布标签。发布说明也要求配套的 `go.laravel.com` v0.1.1。[发布记录](https://github.com/laravel/go/releases/tag/v0.1.1)

## 素材

- 录制本地测试后台和自有示例，无法启动时用自制登录页示意及框架能力卡。见 [README.md](README.md) 和 [script.md](script.md)。

## 限制

- 本轮核对公告与版本记录，未运行示例或测试性能。开场两端使用等价任务和相同字段。

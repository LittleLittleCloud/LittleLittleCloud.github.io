---
title: Machine Space 更新：不用 Docker，也能让 agent 看屏幕
date: 2026-12-12
cover: /blog/machine-space-update/cover-zh.png
summary: 上一篇之后，我在自己的 Windows 和 Mac 上真用了几天，改了一轮。现在 connector 是一个小程序 msc，不用装 Node，也可以不用 Docker；agent 能看屏幕、用浏览器；一台电脑能做什么，只在那台电脑上决定。
---

[上一篇](/blog/zh/machine-space)讲了我为什么做 Machine Space：把家里的 Windows 和 MacBook Pro 放进一个 space，我和朋友都用自己的 agent 来用。

写完之后我天天在用，也踩了不少坑。这几天改了一轮，从 v0.9 一直到 v0.13，现在算是告一段落。这篇讲讲改了什么，为什么这么改。

## connector 变成了一个小程序：msc

以前配对要跑 `npx`，电脑上得先装 Node 22。对一个只想把电脑借给 agent 用的人来说，这个门槛有点莫名其妙。

现在 connector 是一个单独的小程序，叫 msc，macOS、Windows、Linux 都有，什么运行时都不用装。space 页面上会给一行安装命令，macOS 和 Linux 上是：

```bash
curl -fsSL https://agentspace.littlelittlecloud.com/connector/install.sh | sh -s -- pair <CODE> --server https://agentspace.littlelittlecloud.com
```

Windows 上是一行 PowerShell，页面上可以直接复制。顺手加了几样东西：

- **从电脑这边配对。** 运行 `msc pair --server <网址>`，它会显示一个配对码，在 space 页面「添加电脑」里填进去就行。原来从网页生成配对码的方式也还能用。
- **一个能用鼠标点的终端界面。** 直接运行 `msc`，能看到这台电脑的状态、配对、共享文件夹、检查结果和日志。
- **出了问题有人告诉你怎么办。** 电脑上运行 `msc doctor`，或者让 agent 调新的 `diagnose` 工具，会把 Docker、容器、网络、GPU、磁盘和连接挨个检查一遍，每个问题都说怎么处理。电脑离线了，`diagnose` 也会告诉你 space 最后知道的情况。
- **升级要你自己点头。** 有新版本时，终端界面、`msc doctor` 和 space 页面都会提示，运行 `msc update` 才会升级。它不会自己偷偷更新。

用旧的 `npx` 命令连上的电脑照常能用。想换成 msc，在 space 页面复制安装命令跑一次，配对、共享文件夹和任务记录都还在。

## 让 agent 看屏幕、用浏览器

只能跑命令，很多事还是做不了。有的软件只有图形界面，有的网站要登录。所以我加了两个工具：

- `computer`：agent 能看到这台电脑的屏幕，用它的鼠标和键盘。
- `browser`：agent 在 ego lite 里浏览网页，用的是这台电脑自己的登录状态。

这两个工具能做的事比跑命令多得多，用的是我真实的桌面和登录状态。所以我给它们定了很严的规矩：

- 默认关着，只有坐在那台电脑前的人能打开：`msc allow computer` 或 `msc allow browser`。space 里谁都打不开，owner 也不行。
- 可以只开一会儿，比如 `msc allow computer --for 10`，10 分钟后自动关掉。`msc deny` 随时关掉。
- msc 的界面会显示 space 最近一分钟有没有在用，旁边就是停止按钮。
- 只有 owner 和 admin 的 agent 能调这两个工具。

电脑操作背后是 [cua](https://github.com/trycua/cua) 的 computer-server，`msc allow computer` 会自动装好。在 Mac 上要在「屏幕录制」和「辅助功能」里允许 msc，`msc doctor` 会检查这两项，`msc test computer` 会截一张图，把整个流程试一遍。

## 不用 Docker 也能跑命令

上一篇说，agent 的命令都在一个限制很严的容器里跑。这个默认没变，但我自己很快遇到了容器不合适的情况：

- 我想给 agent 一台专门的电脑，比如 Mac 上开的一台 macOS 虚拟机。它本身就是一个隔离环境，再套一层 Docker 只是多余的负担。
- 有些事在容器里根本做不了，比如在 Mac 上用 Xcode 编译，或者调用只有 Windows 才有的工具。

所以现在可以选择直接在电脑上跑命令。还是同一个原则，只能在电脑上打开：运行 `msc allow shell`，这台电脑的命令就直接在电脑上跑，从 `~/AgentSpace/<名字>` 开始；`msc deny shell` 就回到容器。

Windows 上命令用 PowerShell 7（pwsh）跑，不用 bash。退出码的规则和 bash 一样，以最后一条命令为准；停掉一个任务时，它启动的所有进程都会一起结束。

这也意味着 msc 加入 space 不再需要 Docker。没装 Docker 的电脑照样能配对，然后用电脑操作、浏览器操作，或者打开 `msc allow shell` 直接跑命令。

上一篇我写过「除了重启、关机这几个固定操作，space 里的东西不会直接在我电脑上跑」。现在这句话要加一个条件：除非坐在电脑前的人自己打开。我比较推荐的用法是开一台虚拟机，在里面装一个 msc，作为单独的电脑加进 space，这样怎么折腾都碰不到自己的桌面。

## 一台电脑能做什么，只在那台电脑上决定

原来 space 页面的电脑卡片上有几个开关：联网、GPU、直接跑命令。可是直接跑命令在网页上打开之后，还得去电脑上运行 `msc allow shell`。同一件事两个地方设置，两边对不上的时候，谁也说不清现在到底是什么状态。

后来我把规则定得很简单：一台电脑能做什么，只由坐在那台电脑前的人决定。

- 联网和 GPU 用 `msc set network on|off`、`msc set gpu on|off` 改，或者在 msc 的界面里点。
- 命令在哪儿跑，由 `msc allow shell` 决定。
- 电脑操作、浏览器操作，前面说过了，也只能在电脑上开。

space 页面的卡片现在只负责显示：命令在容器里跑还是直接跑、联网和 GPU 开没开、电脑操作和浏览器操作开没开，打开的会高亮。卡片也比以前紧凑了很多。

space 里的 admin 现在可以像 owner 一样管理电脑：添加电脑、生成配对码、移除电脑、重启关机。但他们改不了电脑本身的设置，这件事只属于电脑前的人。

## 几个踩过的坑

自己用起来，才发现很多没想到的问题：

- **两个 msc 抢一条连接。** 我在 Windows 上通过 SSH 又启动了一个 msc，加上登录时自动启动的那个，两个用同一个身份连 space，你顶掉我、我顶掉你，日志里刷满了「Replaced by a newer connection」。现在每台电脑只会跑一个 msc，第二个启动时会发现已经有一个在跑，直接退出。
- **刚装的程序找不到。** 在 Windows 上装完 ego lite，msc 还是说找不到它，因为 msc 的 PATH 是登录时拿到的。现在 msc 每次启动程序前都会从注册表重新读一遍 PATH，不用注销再登录。
- **Mac 没法把 GPU 给容器。** 打开 GPU 设置的 Mac，以前容器会直接启动失败。现在会不带 GPU 启动，`status` 说明原因，`msc doctor` 说怎么处理。
- **网络屏蔽了 PyPI。** 电脑操作要从 PyPI 装 cua，有的网络把它屏蔽了，目前就装不上。这个还没解决。

## 现在的工具

| 工具 | 谁能用 | 干什么 |
| --- | --- | --- |
| `status` | viewer 及以上 | 看有哪些机器、在不在线、负载、正在跑什么，以及每台电脑的设置 |
| `exec` | member 及以上 | 跑一条命令（容器里是 bash，Windows 上直接跑是 pwsh），30 秒内跑完直接返回，跑不完转到后台 |
| `exec_output` | member 及以上 | 看后台任务的输出 |
| `exec_kill` | member 及以上 | 停掉一个任务 |
| `diagnose` | member 及以上 | 检查这台电脑哪里不对，每一项都给出怎么处理 |
| `power` | admin 及以上 | 重启、关机、睡眠或锁屏，要先确认 |
| `computer` | admin 及以上 | 看屏幕、用鼠标和键盘，要电脑前的人先打开 |
| `browser` | admin 及以上 | 在 ego lite 里用这台电脑的登录状态浏览网页，要电脑前的人先打开 |

## 最后

这一轮改下来，Machine Space 的想法没变：每台电脑配对一次，然后像分享文件夹一样分享 space。变的是两件事：门槛更低了，不用 Node，也可以不用 Docker；边界更清楚了，一台电脑能做什么，只有坐在它前面的人说了算。

已经在用的电脑，运行一次 `msc update` 就能升级；还在用 `npx` 版本的，在 space 页面复制安装命令跑一次。还没试过的话，去 [Agent Space](https://agentspace.littlelittlecloud.com) 建一个「共享电脑」类型的 space 就行。每个版本具体改了什么，可以在 [更新日志](https://agentspace.littlelittlecloud.com/releases) 里看到。

> **写在后面**：Agent Space 是我的业余项目，没有 SLA，不保证一直在线。欢迎反馈，可以发邮件到 [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com) 找我。

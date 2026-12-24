---
title: Machine Space：一个 space，共享我所有的机器
date: 2026-12-08
cover: /blog/machine-space/cover-zh.png
summary: Machine Space 总览：把所有电脑放进一个 space，所有 agent 共用这一套设备，可以跑命令、看屏幕、用浏览器，还能在远程桌面上看着它干活。这篇讲为什么做、能做什么、怎么用。
---

这篇是 Machine Space 的总览：为什么做、能做什么、怎么用，以及 agent 能碰到什么。内容按 2026 年 12 月 24 日的版本写，每个功能的细节在文末的几篇文章里。

## 为什么要做这个

我家里有两台电脑。一台是带显卡的 Windows 台式机，平时跑模型用；另一台是 MacBook Pro，写代码用。

我想要的很简单：开一个 agent，就能同时用这两台机器。比如在同一段对话里，先让它去 Windows 上跑个 GPU 任务，跑完再回 Mac 上改代码。我不想为每台机器单独开一套工具、各配一遍。

而且我平时不止用一个 agent，Claude、ChatGPT、Muse 都在用。我希望它们共用同一套设备：不管打开哪个 agent，看到的都是这两台机器，也能接着用同样的文件和环境，不用每个 agent 都从头配一遍。

这两件事我找了一圈，没找到顺手的工具，就自己做了一个，叫 Machine Space。它基于 [Agent Space](https://agentspace.littlelittlecloud.com) 搭建，地址是 [machine.littlelittlecloud.com](https://machine.littlelittlecloud.com)。

## 用 SSH 有什么麻烦

现在不少 AI agent 都能通过 SSH 操作远程机器。但 SSH 是一个 agent 连一台机器，放到我这儿就挺折腾：

- 两台机器，每个 agent 都得配一遍。换个 agent 工具或者多用一个，就要把两台机器的地址、账号、密钥再填一次。
- 不在家里的 agent 连不进来。我的电脑在家里的 NAT 后面，跑在云端或者别的网络里的 agent 想用 SSH 连上，得开端口、搞内网穿透或者组 VPN，哪个都麻烦，机器也暴露得更多。
- 权限给得太多。就算连上了，SSH 给的是一个完整的 shell，整台机器的文件和密钥都看得到。我其实只想让 agent 在一个文件夹里干活。
- 谁干了什么看不到。哪个 agent 在哪台机器上跑了什么、任务跑完没有，都只在各自的对话里，换个 agent 就不知道了。

## 我的做法：把机器放进一个 space

Agent Space 本来就是让几个人通过各自的 agent 用同一份数据的。每个 space 有成员、有角色，还有一个 MCP 地址，支持 MCP 的 agent 接上就能用。Machine Space 就是让 space 里也能放电脑，一个 space 可以放好几台。

这样每个 agent 就不用自己去连每台机器了，大家连的都是同一个 space。

![以前：每个 agent 要对两台机器各配一遍 SSH，不在局域网里的 agent 连不进来；用 Machine Space：两台机器放进一个 space，所有 agent 都连它，共用这两台机器](/blog/machine-space/diagram-zh.svg)

我现在是这么用的：

1. 在 Windows 和 Mac 上各跑一次配对命令，两台机器就都在同一个 space 里了。
2. 把这个 space 的 MCP 地址接到我的 agent 上，一个 agent 就能看到、也能用两台机器。
3. 换一个 agent，或者再多用一个，接上同一个 MCP 地址就行。机器那边什么都不用改，在哪个网络都能用。

## 现在能做什么

- **跑命令。** agent 可以在任何一台机器上跑命令，跑得久的自动转到后台，跑完通知大家。可以用 GPU。
- **看屏幕、用浏览器。** 只有图形界面的软件，或者要在网页上点来点去的事，agent 也能做。
- **两种模式。** container mode（默认）下，命令、桌面和浏览器都在电脑上的一个 Docker 容器里，碰不到电脑本身。host mode 下，agent 直接在电脑上工作，用真实的屏幕和浏览器登录状态，不需要 Docker；命令、屏幕和浏览器默认都关着，要在电脑上分别打开。详见 [host mode 和 container mode](/blog/zh/machine-space-instances)。
- **远程桌面。** 在 space 页面点「打开远程桌面」，就能在浏览器里实时看 agent 在容器里干活，手机上也行。遇到登录或验证码，owner 或 admin 可以接管鼠标和键盘，弄完再交还。详见 [远程桌面](/blog/zh/machine-space-remote-desktop)。
- **一台电脑，多台机器。** 一台电脑可以同时有一个 host 和多个 container，每个都是一台独立的机器，可以加进不同的 space。比如工作用一个容器，自己的项目用另一个。

![远程桌面里的 Chrome，agent 打开了 Machine Space 的更新日志](/blog/machine-space-remote-desktop/desktop.png)

## 怎么用

**配对只要一条命令。** 在 space 页面添加一台电脑，会拿到一个配对码，10 分钟内有效，只能用一次。然后在那台电脑上跑页面给的安装命令，macOS 和 Linux 上是：

```bash
curl -fsSL https://machine.littlelittlecloud.com/connector/install.sh | sh -s -- pair <CODE> --server https://machine.littlelittlecloud.com
```

Windows 上是一行 PowerShell，也在页面上直接复制。它会装好一个叫 msc 的小程序，完成配对，再装一个登录后自动启动的服务，不用管理员权限。默认的 container mode 需要 Docker，除此之外不用装别的运行时。

装好以后，直接运行 `msc` 会打开一个终端界面，状态、共享文件夹和日志都在里面。`msc doctor` 检查哪里有问题，`msc update` 升级。

**不用开端口。** msc 会自己连到云端，保持一条 WebSocket 连接，agent 的请求通过 space 转过来。所以我家电脑在 NAT 后面也没关系，不需要公网 IP、端口转发或者 VPN，agent 跑在哪儿都能用。没人用的时候连接会休眠，基本不花钱。

**所有 agent 用的是同一套工具：**

| 工具 | 谁能用 | 干什么 |
| --- | --- | --- |
| `status` | viewer 及以上 | 看有哪些机器、在不在线、能用多少内存和 CPU、正在跑什么 |
| `exec` | member 及以上 | 跑一条命令。默认等 30 秒，跑完就直接返回结果，跑不完就转到后台 |
| `exec_output` | member 及以上 | 看后台任务的输出 |
| `exec_kill` | member 及以上 | 停掉一个任务 |
| `diagnose` | member 及以上 | 检查这台机器哪里不对，每个问题都给出处理建议 |
| `desktop` | member 及以上 | 拿到远程桌面的链接，需要人帮忙时通知 space 里的成员 |
| `computer` | admin 及以上 | 看屏幕，用鼠标和键盘 |
| `browser` | admin 及以上 | 用浏览器打开网页、点击、填表 |
| `power` | admin 及以上 | container mode 下重启或停止容器；host mode 下重启、关机、睡眠或锁屏。要先确认 |

**后台任务大家都看得到。** 跑得久的任务会转到后台，跑完了 space 会通知成员。每台机器最多同时跑 4 个任务，跑完的任务保留 7 天，谁什么时候跑了什么，都记在 space 的动态里。

## agent 能碰到什么

让这么多 agent 用我的电脑，我最在意的是它们能碰到什么。所以平时我推荐 container mode，agent 做的事都在一个限制很严的容器里。

- 容器基于 Ubuntu 24.04，装好了 git、Python、Node、ripgrep 这些常用工具。根目录只读，不用 root 跑，没有任何额外权限，内存、CPU 和进程数也有上限。
- 默认只能看到电脑上的一个文件夹：`~/AgentSpace/<名字>`，在容器里是 `/workspace`。想多给几个文件夹，在电脑上运行 `msc share <文件夹>`，默认只读，加上 `--write` 才能写。家目录、整个磁盘，还有 `~/.ssh`、`~/.aws` 这类放密钥的目录，加不进去。
- 浏览器的登录状态是容器自己的，和我平时用的浏览器分开。
- 用哪种模式、给哪些文件夹、能不能联网、能不能用 GPU，只能在那台电脑上设置，space 里的人谁都改不了。
- 按角色分权限，每次调用都会重新检查一遍。

host mode 没有这层隔离：打开 shell 之后，命令就以你的用户身份直接在电脑上跑。只在专门的机器上，或者完全信得过 space 里所有人的时候用。

我的 Windows 打开了 GPU（`msc set gpu on`），agent 在容器里跑的任务能直接用显卡。

## 最后

SSH 管的是一个 agent 怎么连上一台机器。我要的是所有 agent 共用我所有的机器。Machine Space 就是干这个的：每台机器配对一次，每个 agent 接上同一个地址就行。

想试试的话，去 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space，照页面上的提示在每台电脑上跑安装命令，再把 space 的 MCP 地址接到你常用的 agent 上。想和别人一起用，把对方拉进 space 就行。

想了解更多：

- [host mode 和 container mode](/blog/zh/machine-space-instances)：两种模式怎么选、怎么设置，一台电脑怎么放多台机器。
- [远程桌面](/blog/zh/machine-space-remote-desktop)：怎么看、怎么接管，大概怎么实现的。
- [不用 Docker，也能让 agent 看屏幕](/blog/zh/machine-space-update)：msc、电脑操作和浏览器操作的由来。
- [更新日志](https://machine.littlelittlecloud.com/releases)：每个版本改了什么。

> **写在后面**：Agent Space 是我的业余项目，没有 SLA，不保证一直在线。欢迎反馈，可以发邮件到 [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com) 找我。

---
title: Machine Space：一个 space，共享我所有的机器
date: 2026-12-08
cover: /blog/machine-space/cover-zh.png
summary: Machine Space 总览：把所有电脑放进一个 space，所有 agent 共用这一套设备，可以跑命令、看屏幕、用浏览器，还能在远程桌面上看着它干活。这篇讲它解决什么问题、能做什么、怎么用。
---

这篇是 Machine Space 的总览：解决什么问题、能做什么、怎么用，以及 agent 能碰到什么。内容按 2026 年 12 月 24 日的版本写，每个功能的细节在文末的几篇文章里。

## 要解决什么问题

我家里有两台电脑：一台带显卡的 Windows 台式机，一台写代码用的 MacBook Pro。我平时会用 Claude、ChatGPT、Muse 几个 agent，希望它们都能用上这两台机器。

现在主流的 agent 大多支持 computer use 和 browser use，有的还能远程操作别的机器。问题是，**它们互相不通用**：给 Claude 配好的机器，ChatGPT 和 Muse 用不了。

每家都要在每台机器上装自己的程序、登录、授权，配好了也只给自家的 agent 用。三个 agent 两台机器，差不多的事就要做六遍。以后换一个 agent，或者加一台机器，又得再来一轮。

我想要的是：**每台机器只配置一次，所有支持 MCP 的 agent 都能用，包括 computer use 和 browser use。** 所以我做了 Machine Space。它基于 [Agent Space](https://agentspace.littlelittlecloud.com) 搭建，地址是 [machine.littlelittlecloud.com](https://machine.littlelittlecloud.com)。

## 我的做法：把机器放进一个 space

Agent Space 本来就是让几个人通过各自的 agent 用同一份数据的。每个 space 有成员、有角色，还有一个 MCP 地址，支持 MCP 的 agent 接上就能用。Machine Space 就是让 space 里也能放电脑，一个 space 可以放好几台。

这样每个 agent 就不用自己去连每台机器了，大家连的都是同一个 space。

![以前：Claude、ChatGPT、Muse 要对两台机器各配一遍，一共六份配置；用 Machine Space：两台机器各配一次放进一个 space，所有 agent 都连它，共用这两台机器](/blog/machine-space/diagram-zh.svg)

我现在是这么用的：

1. 在 Windows 和 Mac 上各跑一次配对命令，两台机器就都在同一个 space 里了。
2. 把这个 space 的 MCP 地址接到我的 agent 上，一个 agent 就能看到、也能用两台机器。
3. 换一个 agent，或者再多用一个，接上同一个 MCP 地址就行。机器那边什么都不用改，在哪个网络都能用。

## 现在能做什么

- **跑命令。** agent 可以在任何一台机器上跑命令，跑得久的自动转到后台，跑完通知大家。可以用 GPU。
- **computer use 和 browser use。** 只有图形界面的软件，或者要在网页上点来点去的事，agent 也能做。
- **两种模式。** container mode（默认）下，命令、桌面和浏览器都在电脑上的一个 Docker 容器里，碰不到电脑本身。host mode 下，agent 直接在电脑上工作，用真实的屏幕和浏览器登录状态，不需要 Docker；命令、屏幕和浏览器默认都关着，要在电脑上分别打开。详见 [host mode 和 container mode](/blog/zh/machine-space-instances)。
- **远程桌面。** 在浏览器里实时看 agent 干活，需要时接过鼠标和键盘，手机上也行。下面有一节专门介绍。
- **一台电脑，多台机器。** 一台电脑可以同时有一个 host 和多个 container，每个都是一台独立的机器，可以加进不同的 space。比如工作用一个容器，自己的项目用另一个。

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

## 远程桌面

container mode 下，每台机器的容器里都有一个桌面，agent 的 computer use 和 browser use 都在上面进行。远程桌面就是让你在浏览器里看到同一块屏幕，不用另外装软件，也不用在电脑上打开什么开关。

![远程桌面里的 Chrome，agent 打开了 Machine Space 的更新日志](/blog/machine-space-remote-desktop/desktop.png)

**看 agent 干活。** 在 space 页面的机器卡片上点「打开远程桌面」就行，space 里的成员都能看。不管是 Claude、ChatGPT 还是 Muse 在操作，看到的都是同一个桌面。

**卡住的时候接手。** agent 遇到登录、验证码这类要人来做的事，会给出远程桌面的链接，并通知 space 里的成员。owner 或 admin 点开链接：

1. 点「接管」，鼠标和键盘就归你。这时 agent 的 computer use 只能截图，不能点击和打字。
2. 自己登录，或者把验证码填好。
3. 点「交还」，agent 接着做。

登录状态会留在容器里，下次 agent 打开同一个网站，一般不用再登录。

**其他功能。** 接管时可以和远程桌面互相复制粘贴文字，也可以打开声音、切到全屏。手机上点一下是单击，两指点是右键，两指滑动是滚动，要打字就点「键盘」按钮。

远程桌面同样不用在电脑上开端口。谁打开过、谁接管过，都会记在 space 的动态里。host mode 目前没有远程桌面。实现细节见 [远程桌面这篇](/blog/zh/machine-space-remote-desktop)。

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

每台机器配置一次，每个支持 MCP 的 agent 接上同一个地址，就能跑命令、看屏幕、用浏览器。Machine Space 就是干这个的。

想试试的话，去 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space，照页面上的提示在每台电脑上跑安装命令，再把 space 的 MCP 地址接到你常用的 agent 上。想和别人一起用，把对方拉进 space 就行。

想了解更多：

- [host mode 和 container mode](/blog/zh/machine-space-instances)：两种模式怎么选、怎么设置，一台电脑怎么放多台机器。
- [远程桌面](/blog/zh/machine-space-remote-desktop)：怎么看、怎么接管，大概怎么实现的。
- [不用 Docker，也能让 agent 看屏幕](/blog/zh/machine-space-update)：msc、电脑操作和浏览器操作的由来。
- [更新日志](https://machine.littlelittlecloud.com/releases)：每个版本改了什么。

> **写在后面**：Agent Space 是我的业余项目，没有 SLA，不保证一直在线。欢迎反馈，可以发邮件到 [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com) 找我。

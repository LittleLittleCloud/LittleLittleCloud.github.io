---
title: Machine Space：一个 space，共享我所有的机器
date: 2026-12-08
cover: /blog/machine-space/cover-zh.png
summary: 我想用一个 agent 同时操作家里的 Windows 和 MacBook Pro，国内的朋友也想用他自己的 agent 来用这两台机器。于是我做了 Machine Space：把机器放进一个 space，分享 space 就等于分享了机器。
---

## 为什么要做这个

我家里有两台电脑。一台是带显卡的 Windows 台式机，平时跑模型用；另一台是 MacBook Pro，写代码用。

我想要的很简单：开一个 agent，就能同时用这两台机器。比如在同一段对话里，先让它去 Windows 上跑个 GPU 任务，跑完再回 Mac 上改代码。我不想为每台机器单独开一套工具、各配一遍。

后来国内有个朋友也想用我的机器，而且想用他自己的 agent。可我的机器在我家的局域网里，他在国内，平常那种 SSH 共享的办法在他那儿根本用不了。

这两件事我找了一圈，没找到顺手的工具，就自己做了一个，叫 Machine Space。它是 [Agent Space](https://agentspace.littlelittlecloud.com) 里的一种 space。

## 用 SSH 有什么麻烦

现在不少 AI agent 都能通过 SSH 操作远程机器。但 SSH 是一个 agent 连一台机器，放到我这儿就挺折腾：

- 两台机器，每个 agent 都得配一遍。换个 agent 工具或者多用一个，就要把两台机器的地址、账号、密钥再填一次。
- 朋友连不进来。我的电脑在家里的 NAT 后面，他在另一个网络里。想让他用 SSH 连上，得开端口、搞内网穿透或者组 VPN，哪个都麻烦，机器也暴露得更多。
- 权限给得太多。就算连上了，SSH 给的是一个完整的 shell，整台机器的文件和密钥都看得到。我其实只想让他的 agent 在一个文件夹里干活。
- 谁干了什么看不到。哪个 agent 在哪台机器上跑了什么、任务跑完没有，都只在各自的对话里。

## 我的做法：把机器放进一个 space

Agent Space 本来就是让几个人通过各自的 agent 用同一份数据的。每个 space 有成员、有角色，还有一个 MCP 地址，支持 MCP 的 agent 接上就能用。Machine Space 就是让 space 里也能放电脑，一个 space 可以放好几台。

这样每个 agent 就不用自己去连每台机器了，大家连的都是同一个 space。

![以前：我的 agent 要对两台机器各配一遍 SSH，朋友不在局域网里连不进来；用 Machine Space：两台机器放进一个 space，我和朋友都用自己的 agent 直接使用](/blog/machine-space/diagram-zh.svg)

我现在是这么用的：

1. 在 Windows 和 Mac 上各跑一次配对命令，两台机器就都在同一个 space 里了。
2. 把这个 space 的 MCP 地址接到我的 agent 上，一个 agent 就能看到、也能用两台机器。
3. 把朋友拉进这个 space。他把同一个 MCP 地址接到自己的 agent 上就能用，在哪个网络都行。

以后换 agent、多加一个人、再加一台机器，在 space 里点几下就行，SSH 不用再碰。

## 怎么用

**配对只要一条命令。** 在 space 页面添加一台电脑，会拿到一个配对码，10 分钟内有效，只能用一次。然后在那台电脑上跑：

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

它会拿配对码换一个机器密钥，构建好工作镜像，再装一个登录后自动启动的服务（macOS 用 launchd，Linux 用 systemd，Windows 放在启动项里），不用管理员权限。电脑上要先装好 Docker 和 Node 22 以上的版本。

**不用开端口。** 电脑上的 connector 会自己连到云端，保持一条 WebSocket 连接，agent 的请求通过 space 转过来。所以我家电脑在 NAT 后面也没关系，不需要公网 IP、端口转发或者 VPN，朋友在哪儿都能用。没人用的时候连接会休眠，基本不花钱。

**所有 agent 用的是同一套工具：**

| 工具 | 谁能用 | 干什么 |
| --- | --- | --- |
| `status` | viewer 及以上 | 看有哪些机器、在不在线、负载怎么样、正在跑什么 |
| `exec` | member 及以上 | 跑一条 bash 命令。30 秒内跑完就直接返回结果，跑不完就转到后台 |
| `exec_output` | member 及以上 | 看后台任务的输出 |
| `exec_kill` | member 及以上 | 停掉一个任务 |
| `power` | owner | 重启、关机、睡眠或锁屏，要先确认 |

**后台任务大家都看得到。** 跑得久的任务会转到后台，跑完了 space 会通知所有人。每台机器最多同时跑 4 个任务，跑完的任务保留 7 天，谁什么时候跑了什么，都记在 space 的动态里。

## 别人的 agent 能碰到什么

让别人的 agent 用我的电脑，我最在意的是它能碰到什么。在 Machine Space 里，agent 的命令都在一个限制很严的容器里跑。

- 容器基于 Ubuntu 24.04，装好了 git、Python、Node、ripgrep 这些常用工具。根目录只读，不用 root 跑，没有任何额外权限，内存、CPU 和进程数也有上限。
- 默认只能看到一个文件夹：`~/AgentSpace/<名字>`，在容器里是 `/workspace`。想多给几个文件夹，可以在电脑上用 `share` 命令加，默认只读，加上 `--write` 才能写。家目录、整个磁盘，还有 `~/.ssh`、`~/.aws` 这类放密钥的目录，加不进去。
- 给哪些文件夹，只能在那台电脑上设置，space 里的人谁都改不了。
- 按角色分权限：viewer 只能看状态，member 才能跑命令，重启、关机这类操作只有 owner 能做。每次调用都会重新检查一遍。
- 除了重启、关机这几个固定操作，space 里的东西不会直接在我电脑上跑。

我的 Windows 打开了 GPU 选项，容器启动时会带上 `--gpus all`，agent 跑的任务能直接用显卡。

## 最后

SSH 管的是一个 agent 怎么连上一台机器。我要的是一个 agent 管我所有的机器，朋友在哪儿都能用他自己的 agent 来用。Machine Space 就是干这个的：每台机器配对一次，然后像分享文件夹一样，把 space 分享出去就行。

想试试的话，去 [Agent Space](https://agentspace.littlelittlecloud.com) 建一个「共享电脑」类型的 space，照页面上的提示在每台电脑上跑配对命令，再把 space 的 MCP 地址接到你常用的 agent 上。想给谁用，就把谁拉进来。

> **写在后面**：Agent Space 是我业余做的个人项目，现在免费给大家试用。服务器的钱是我自己出的，没有 SLA，不保证一直在线，也不保证数据不丢。用的人太多或者用量太大的话，我可能会加限制、收费，或者关掉一部分功能。欢迎试用、提意见，但请别拿它当正式的生产环境，也别用来跑大批量的自动化任务。想多用一些的话，直接在 [X 上找我](https://x.com/bigmiao6)聊。

---
title: Machine Space：一个 space，共享我所有的机器
date: 2026-12-08
cover: /blog/machine-space/cover-zh.png
summary: 我想用一个 agent 遥控家里的 Windows GPU 机器和 MacBook Pro，国内的朋友也想用他自己的 agent 来用，但他不在我的局域网里。Machine Space 把机器收敛到一个 space，共享 space 就能共享机器。
---

## 我为什么要做 Machine Space

起因是我自己的两个需求。

我家里有两台电脑：一台带 GPU 的 Windows 台式机，一台 MacBook Pro。跑模型、训练用 Windows，日常开发用 Mac。我希望**只用一个 agent，就能同时遥控这两台机器**：在同一段对话里，让它去 Windows 上跑个 GPU 任务，再回到 Mac 上改代码，而不是两边各开一套工具、各配一遍。

另一个需求来自一位在国内的朋友。他也想用我的机器，而且想用**他自己的 agent**。问题是，我的机器不在他的局域网里，常规的 SSH 共享方式在他那里根本走不通。

这两个需求，现有的工具都满足得不太好。Machine Space 就是为它们而做的，它是 [Agent Space](https://agentspace.littlelittlecloud.com) 里的一种 space。

## 问题：SSH 是点对点的，跨不出局域网

现在很多 AI agent 都支持 SSH remote，能力上已经够了。麻烦在于 SSH 是「一个 agent 对一台机器」的点对点设置，放到我的场景里，问题一个接一个：

- **两台机器，每个 agent 各配一遍**：Windows 要单独装好 OpenSSH 服务端，Mac 也要配；每换或者每加一个 agent 工具，又得把两台机器的地址、账号和密钥重新配一遍。
- **朋友连不进来**：我的机器在家里的 NAT 后面，朋友在另一个城市、另一个网络里。要让他的 agent 用 SSH 连上，就得开端口、配内网穿透或者组 VPN，每一项都麻烦，也都会把机器暴露得更多。
- **交出去的权限太大**：就算连上了，SSH 给他的 agent 的是一个完整的 shell，能看到整台机器的文件和凭据。我只想让它在一个文件夹里干活，SSH 却很难只给这么多。
- **彼此看不到对方在做什么**：谁的 agent 在哪台机器上跑了什么、长任务跑完没有，都散落在各自的会话里。

## 想法：把机器收敛到一个 space，共享这个 space

Machine Space 换了一个角度：**不再让每个 agent 各自去连每台机器，而是把机器都放进一个 space，再把这个 space 共享出去。**

Agent Space 本来就是「多人通过各自的 agent 使用同一份数据」的平台：每个 space 有成员、角色和一个 MCP 地址，任何支持 MCP 的 agent 连上就能用。Machine Space 把「一台电脑」也变成了 space 里的一种资源，一个 space 可以放好几台。

![以前：我的 agent 要对两台机器各配一遍 SSH，朋友不在局域网里连不进来；用 Machine Space：两台机器放进一个 space，我和朋友都用自己的 agent 直接使用](/blog/machine-space/diagram-zh.svg)

落到我的场景里就是：

1. 我在 Windows 和 Mac 上各运行一次配对命令，两台机器就都进了同一个 space。
2. 我把 space 的 MCP 地址接到自己的 agent 上，一个 agent 就能看到并使用两台机器。
3. 我把朋友邀请进这个 space，他把同一个 MCP 地址接到他自己的 agent 上，不管他在哪个网络里，都能直接用。

之后换 agent、再加一个人、再加一台机器，都只是 space 层面的一次操作，不需要再碰 SSH。

## 怎么做到的

**一条命令配对。** 机器主人在 space 页面添加电脑，拿到一个 10 分钟有效的一次性配对码，然后在那台电脑上运行：

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

它会把配对码换成机器密钥，构建工作镜像，并装成一个随登录启动的用户级服务（macOS 用 launchd，Linux 用 systemd，Windows 用启动项），不需要管理员权限。前提是装好 Docker 和 Node 22+。

**由机器主动连出去，不用开端口。** 电脑上的 connector 主动和云端保持一条 WebSocket 连接，agent 的调用经由 space 转发过来。这正是朋友能连进来的原因：我家的电脑在 NAT 后面也没关系，不需要公网 IP、端口转发或 VPN，他在哪个网络都一样。空闲时连接处于休眠状态，几乎没有成本。

**所有 agent 用同一套工具：**

| 工具 | 最低角色 | 作用 |
| --- | --- | --- |
| `status` | viewer | 查看有哪些机器、是否在线、负载和正在跑的任务 |
| `exec` | member | 跑一条 bash 命令；30 秒内结束就直接返回输出，否则转为后台任务 |
| `exec_output` | member | 读取后台任务的输出 |
| `exec_kill` | member | 停止一个任务 |
| `power` | owner | 重启、关机、睡眠或锁屏（需要确认） |

**长任务大家都看得到。** 转入后台的任务结束时，space 会通知所有成员。每台机器最多同时跑 4 个任务，已完成的任务保留 7 天，谁在什么时候跑了什么都记在 space 的活动记录里。

## 共享，但不交出整台机器

把机器交给别人的 agent，最担心的是权限失控。Machine Space 的做法是：agent 的命令只在一个加固过的容器里运行，而不是直接跑在你的系统上。

- **隔离的工作容器**：基于 Ubuntu 24.04，预装 git、Python、Node、ripgrep 等常用工具；根文件系统只读、以非 root 运行、去掉所有 capabilities，并限制内存、CPU 和进程数。
- **只看得到一个文件夹**：容器默认只挂载 `~/AgentSpace/<名字>`（容器内的 `/workspace`）。主人可以在本机用 `share` 额外共享文件夹，默认只读，加 `--write` 才可写；家目录、整块磁盘以及 `~/.ssh`、`~/.aws` 这类凭据目录会被拒绝。
- **共享只能在本机上决定**：哪些文件夹对 agent 可见，只能在那台电脑上设置，space 里的任何人都改不了。
- **按角色授权**：viewer 只能查看状态，member 才能跑命令，重启关机这类电源操作只有 owner 能做。每次调用都会重新检查角色。
- **宿主机不执行 space 的命令**：除了固定的几个电源操作，space 里的任何内容都不会直接在宿主机上运行。

我的 Windows 机器打开了 GPU 设置，容器会以 `--gpus all` 启动，agent 跑的任务可以直接用上那块显卡。

## 结语

SSH remote 解决的是「一个 agent 怎么连上一台机器」。我想要的是「一个 agent 管我所有的机器，朋友也能用他自己的 agent 来用，不管他在哪」。Machine Space 的答案是把机器收敛到一个 space：每台机器配对一次，然后像分享一个文件夹一样分享这个 space。

想试试的话：在 [Agent Space](https://agentspace.littlelittlecloud.com) 创建一个「共享电脑」类型的 space，按页面提示在每台电脑上运行配对命令，再把 space 的 MCP 地址接到你常用的 agent 上；想和谁共享，就邀请谁加入这个 space。

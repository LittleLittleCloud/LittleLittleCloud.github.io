---
title: Machine Space：让多个 Agent 共用一台机器
date: 2026-12-08
cover: /blog/machine-space/cover-zh.png
summary: 很多 AI agent 已经支持 SSH remote，但每个都要单独配置。Machine Space 把共享机器收敛到一个 space 里，通过共享 space 来复用。
---

## Agent 不缺能力，缺的是一台大家都能用的机器

今天的 AI agent 已经不只会聊天。Claude、ChatGPT、各种编程 agent 都能跑命令、改代码、跑测试，很多还支持通过 SSH remote 去操作另一台机器。

能力有了，新的问题随之出现：当你手上有好几个 agent，家里或团队里还有好几个人在用各自的 agent 时，**机器怎么共享？** [Agent Space](https://agentspace.littlelittlecloud.com) 里的 Machine Space 就是为回答这个问题而做的。

## 问题：每个 agent 都要单独配一遍 SSH

SSH remote 本身很好用，麻烦在于它是「一个 agent 对一台机器」的点对点设置。agent 越多、人越多，配置就成倍增加。

- **重复配置**：Claude Desktop、Claude Code、ChatGPT、Cursor……每个工具的 remote 配置方式都不一样，同一台机器要配 N 遍。
- **换人就要重来**：家人或同事想让自己的 agent 也用这台机器，就得再发一次地址、账号和密钥，再教一遍怎么配。
- **网络门槛**：家里或办公室的机器通常在 NAT 后面，要开端口、配内网穿透或 VPN，agent 才连得上。
- **权限太大**：SSH 给的是一个完整的 shell。agent 一旦拿到，就能看到整台机器的文件和凭据，很难只给它「刚好够用」的权限。
- **没有记录**：谁的 agent 在什么时候跑了什么命令、任务跑完没有，分散在各自的会话里，别人看不到。

结果是：机器明明只有一台，却被拆成了 N 份互不相通的配置。

## 想法：把共享机器收敛到一个 space 里

Machine Space 换了一个角度：**不再让每个 agent 各自去连机器，而是把机器放进一个 space，再共享这个 space。**

Agent Space 本来就是「多人通过各自的 agent 使用同一份数据」的平台：每个 space 有成员、角色和一个 MCP 地址，任何支持 MCP 的 agent 连上就能用。Machine Space 把「一台电脑」也变成了 space 里的一种资源。

![以前每个 agent 各配一遍 SSH；现在机器只配一次，加入 space 的人和 agent 直接可用](/blog/machine-space/diagram-zh.svg)

这样一来，配置的复杂度从「agent 数 × 机器数」降到了「机器只配一次」：

1. 机器的主人在自己电脑上配对一次。
2. 想让谁用，就邀请谁加入这个 space，或者分享 space。
3. 成员把 space 的 MCP 地址接到自己常用的 agent 上，就能在这台机器上跑命令。

换 agent、加新成员、换一台机器，都只是 space 层面的一次操作，不需要再碰 SSH。

## 怎么做到的

**一条命令配对。** 机器主人在 space 页面添加电脑，拿到一个 10 分钟有效的一次性配对码，然后在那台电脑上运行：

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

它会把配对码换成机器密钥，构建工作镜像，并装成一个随登录启动的用户级服务（macOS 用 launchd，Linux 用 systemd，Windows 用启动项），不需要管理员权限。前提是装好 Docker 和 Node 22+。

**由机器主动连出去，不用开端口。** 电脑上的 connector 主动和云端保持一条 WebSocket 连接，agent 的调用经由 space 转发过来。家里的电脑在 NAT 后面也没关系，不需要公网 IP、端口转发或 VPN。空闲时连接处于休眠状态，几乎没有成本。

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

需要 GPU 的机器也可以打开 GPU 设置，容器会以 `--gpus all` 启动，直接使用宿主机的显卡。

## 结语

SSH remote 解决的是「一个 agent 怎么连上一台机器」，Machine Space 想解决的是「一群人和一群 agent 怎么共用一台机器」。答案是把机器收敛到一个 space：配对一次，然后像分享一个文件夹一样分享它。

想试试的话：在 [Agent Space](https://agentspace.littlelittlecloud.com) 创建一个「共享电脑」类型的 space，按页面提示在你的电脑上运行配对命令，再把 space 的 MCP 地址接到你常用的 agent 上即可。

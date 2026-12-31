---
title: 不用 Tailscale，让 Muse 远程使用家里的电脑
date: 2026-12-31
summary: Meta 的 Muse 跑在云端，连不到你家里的电脑。在聊天里让它把 Machine Space 加成自定义连接器，手机上的 Muse 就能在家里的电脑上跑命令、查任务、用浏览器。不用 Tailscale，不用 VPN，不开端口。
---

[Muse](https://muse.ai) 是 Meta 的个人 AI agent，在 Meta 云端一台自己的电脑上工作。这台电脑不在你家的网络里，所以 Muse 自己连不到你家里的电脑。

常见的办法是用 Tailscale 或 VPN 把两边拉进同一张网，但 Muse 那台电脑在 Meta 云端，不归你管。[Machine Space](https://machine.littlelittlecloud.com) 换了个方向：让家里的电脑主动往外连。

## 实际效果

在手机上问 Muse 一句“bigmiao 上跑着什么呢”，它就去家里那台 Windows 电脑上看了一圈：

![Muse 回答：HENETs 的任务刚跑完，46 个 TCGA 切片 0 错误，用时 22 小时 16 分；ComfyUI 还在 8188 端口运行，GPU 空闲但占着 17.8GB 显存](/blog/muse-remote-computer/status.jpg)

再问它 Machine Space 给了它哪些权限，它也能说清楚：命令、桌面和浏览器都只在那台电脑的 Linux 容器里，碰不到 Windows 主机本身。

![Muse 说明机器的设置：docker 后端，exec、computer、browser 都只在容器里运行，共享文件夹 /shares/repos 可写，每条命令都有记录](/blog/muse-remote-computer/permissions.jpg)

## 设置

**1. 配对电脑。** 在 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space，添加电脑，在电脑上运行页面给出的命令，填入配对码。默认的容器模式需要 Docker。

**2. 让 Muse 建一个自定义连接器。** Muse 没有“添加 MCP 服务器”的菜单，直接在 Muse 应用或 [muse.ai](https://muse.ai) 上新开一个对话，发这段话：

```text
Create a custom connector for Machine Space. It is a remote MCP server over streamable HTTP at https://machine.littlelittlecloud.com/mcp and it signs in with OAuth.
```

**3. 登录并批准。** Muse 显示连接器卡片后，点 Connect，登录 Machine Space，选择你的 space。Muse 会先试用一遍工具，Sentinel 弹出确认时逐条批准。

## 示例指令

```text
studio-mac 上现在在跑什么？我那个长任务跑完了吗？显存用了多少？
```

## 背后的原理

电脑上的连接器 msc 开机自动启动，走 HTTPS 往外连一条 WebSocket，跟打开网页一样，路由器不用改。这条连接一直挂着，每 30 秒报一次平安，断了自己重连。

Muse 调用 Machine Space 的工具，Machine Space 把请求顺着这条连接发给电脑，msc 在容器里执行，结果原路返回。电脑不开任何端口，外面连不进来。

## 注意

- Meta 不审核自定义连接器。在 Sentinel 里批准之前，先看清要执行的命令。
- Muse 自己也有浏览器。想用你电脑上的浏览器，在指令里说明要用 Machine Space。
- 默认情况下 agent 在容器里工作，有自己的桌面和 Chrome，只能看到你共享的文件夹，看不到你的屏幕和登录状态。
- 电脑要开着，不能睡眠。

完整步骤和安装命令：[Muse 使用指南](https://machine.littlelittlecloud.com/zh/use-cases/muse)。

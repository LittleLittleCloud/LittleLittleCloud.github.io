---
title: 让 AI agent 远程使用你的电脑：三种方案对比
date: 2026-12-30
summary: Claude 和 Codex 都已经能操作屏幕和浏览器。这篇介绍让 agent 使用一台你不在跟前的电脑的三种做法：AI 工具自带的远程能力、Tailscale 组网和远程 MCP，以及怎么选。
---

2026 年，让 AI agent 替你操作电脑已经不是新鲜事：Claude 和 Codex 都能看屏幕、点鼠标、开浏览器。但真正用起来，很快会碰到一个问题：**agent 在哪，电脑在哪，人又在哪**。

几个常见场景：

- 人在外面，想让家里那台 Mac 跑完测试、把结果发给你。
- 手里只有手机，想让 Claude 在公司电脑上查一个只有内网才能打开的后台。
- 家里有一台闲置的台式机或 Mac mini，想让它当 agent 的"工位"，全家或团队里几个人都能用。
- 想让 agent 放手去试，但又不希望它碰到电脑上的私人文件。

解决"让 agent 远程使用电脑"大致有三条路：用 AI 工具自带的远程能力，自己组网后用 SSH 或远程桌面，或者通过远程 MCP 把电脑接进 agent。下面逐一介绍，最后放在一起比较。

## 方案一：AI 工具自带的远程能力

Claude 和 Codex 现在都自带"操作电脑"和"操作浏览器"两种能力，也都能从手机远程指挥。它们的共同点是：**agent 跑在你那台电脑上的桌面 App 里**，手机只是遥控器。

### Claude

- **Computer use**：Claude 桌面 App 里的 Cowork 和 Claude Code 可以直接看屏幕、点鼠标、敲键盘，[macOS 和 Windows 都支持](https://support.claude.com/en/articles/14128542-use-computer-use)，需要 Pro、Max 或 Ultra 套餐。它会先用连接器，其次用浏览器，最后才去直接操作屏幕。
- **浏览器**：Claude in Chrome 扩展让 Claude 在你自己的 Chrome 里操作，用的是你已有的登录状态。
- **从手机遥控**：手机上的 Claude App 和桌面 App 配对后（Dispatch），可以在手机上派任务，让 Mac 或 PC 去做；写代码的场景下，Claude Code 的 [Remote Control](https://code.claude.com/docs/en/remote-control) 能把本机正在跑的会话接到手机或网页上，代码和文件始终留在本机。

### Codex

- **后台 computer use**：2026 年 4 月起，[Codex 桌面 App 可以用自己的光标操作 Mac 上的应用](https://openai.com/index/codex-for-almost-everything/)，而且在后台进行，不抢你的鼠标。这项能力最初只在 macOS 上提供。
- **浏览器**：Codex 有内置浏览器，也能通过 ChatGPT 浏览器扩展操作你自己的 Chrome、Edge 等浏览器。
- **云端电脑**：Codex Cloud 从 2026 年 11 月底开始也能在 OpenAI 的云端机器上[使用浏览器和桌面](https://www.neowin.net/news/openais-codex-cloud-can-now-use-a-browser-and-desktop-to-build-and-test-apps/)，但那是 OpenAI 的电脑，不是你的。

### 优点

- **几乎零配置**：装好桌面 App、打开开关就能用，体验最顺。
- **能用你本机的一切**：登录状态、本地文件、内网，agent 看到的就是你看到的。

### 局限

- **一台电脑绑一个人**：agent 是"你的 Claude"或"你的 Codex"，用的是你的账号和你的屏幕，没法让家人或同事的 agent 也来用这台电脑。
- **绑定特定工具**：Claude 的能力只给 Claude 用，Codex 的只给 Codex 用；在 ChatGPT 里就用不了 Claude 那边配好的电脑。
- **电脑要醒着、App 要开着**：电脑睡眠或桌面 App 关掉后，远程任务就停了。
- **权限很大**：computer use 操作的是你真实的桌面，Anthropic 也明确建议不要把它用在涉及医疗、财务等敏感数据的应用上。
- **平台支持参差**：Claude 的 computer use 只支持 macOS 和 Windows；Codex 的 computer use 发布时只有 macOS。

## 方案二：组网，再用 SSH 或远程桌面

这是开发者最熟悉的做法：先用 [Tailscale](https://tailscale.com) 这类工具把手机、笔记本和家里的电脑组进同一个私有网络，再用 SSH 登录那台电脑，在上面跑 Claude Code 或 Codex CLI；需要看屏幕时再开远程桌面。

Tailscale 基于 WireGuard，装好后每台设备会拿到一个固定的内网地址，不用在路由器上开端口，也不用配动态 DNS。个人版免费，支持最多 6 个用户。常见的组合是 Tailscale + SSH + tmux：在家里开一个长任务，把 tmux 会话挂起，出门后用手机的 SSH 客户端接回去看进度。现在一些桌面 App 也支持通过 SSH 连到远程主机跑 agent，组网后可以直接用。

### 优点

- **完全在自己手里**：代码、密钥和数据都不经过第三方服务器，网络是点对点加密的。
- **最灵活**：任何能跑在终端里的 agent 都能用，也能顺便访问家里的 NAS、开发服务器等其他设备。
- **生态成熟**：文档和教程很多，出了问题容易搜到答案。

### 局限

- **适合会用终端的人**：SSH 密钥、tmux、开机自启都要自己配。对不写代码的家人或同事来说门槛很高。
- **网页版和手机上的 Claude、ChatGPT 用不上**：它们不会 SSH，只有跑在你自己机器上的 agent 才能进这个网络。
- **默认没有隔离**：agent 拿到的是一个完整的 shell，能看到你的所有文件。要隔离就得自己开专用用户、配容器。
- **多人共用不好管**：网络 ACL 只管谁能连上哪台机器，不管连上以后能做什么；谁的 agent 跑了哪条命令，也没有现成的记录。

## 方案三：通过远程 MCP 把电脑接进 agent

MCP（Model Context Protocol）是现在 Claude、ChatGPT、Codex 等主流 agent 都支持的工具协议。思路是：在电脑上装一个小程序，把这台电脑"变成"一个远程 MCP 连接器，任何支持 MCP 的 agent 加上这个连接器后，就能在上面执行命令、操作浏览器和屏幕。

和本地 MCP 服务器（比如 Desktop Commander）不同，远程 MCP 不要求 agent 和电脑在同一处：网页版和手机上的 Claude、ChatGPT 也能用。下面以 [Machine Space](https://machine.littlelittlecloud.com) 为例说明这类方案怎么用。

### 怎么用

1. **配对电脑**：在 Mac、Linux 或 Windows 上运行一条安装命令，装好连接器 `msc`，它会显示一个配对码；在网页上登录、添加电脑、填入配对码。
2. **连上 agent**：把空间的 MCP 地址作为自定义连接器加到 Claude 或 ChatGPT 里，Claude Code 也可以直接装插件。
3. **直接说话**：在手机上对 Claude 说"在书房台式机上跑一下测试"，它就会在那台电脑上执行。长任务会转入后台，完成后通知你。

### 安全边界怎么划

- **默认跑在容器里**：命令跑在一个加固的 Docker 容器里，只能看到你共享的文件夹（默认只读），网络和 GPU 可以单独开关。
- **权限只能在电脑本机上打开**：直接用屏幕、浏览器或主机 shell 默认都是关的，只有坐在那台电脑前的人能打开，网页和 agent 都改不了。
- **容器里也有桌面**：容器模式下，agent 的 computer use 和浏览器操作的是容器里的一块独立屏幕，不是你真实的桌面。遇到登录、验证码这类要人来的步骤，可以用远程桌面链接接管键鼠，弄完再交还给 agent。

### 多人共用一台电脑

可以邀请家人或同事进入同一个空间，分配所有者、管理员、成员或只读角色。每个人用自己的 agent —— 一个用 Claude，一个用 ChatGPT 都行 —— 活动记录会显示谁的 agent 运行了什么。

### 优点

- **不挑 agent**：任何支持远程 MCP 的客户端都能用，包括手机上的 Claude 和 ChatGPT。
- **默认隔离**：不用自己配容器和专用用户，就能让 agent 放手去试。
- **为多人共用设计**：角色权限、活动记录、人工接管都是现成的。
- **屏幕不被占用**：agent 在容器里的桌面上操作，你照常用自己的电脑。

### 局限

- **多了一个第三方服务**：命令要经过平台转发到你的电脑，不像 Tailscale 那样点对点直连。
- **容器模式需要 Docker**：没装 Docker 的话只能用主机模式，那就失去了容器隔离。
- **电脑同样要在线**：关机或睡眠时会显示离线，agent 暂时用不了。
- **免费档有上限**：免费版最多 5 台电脑、每月 2,000 条命令，远程桌面需要付费版。

## 三种方案对比

三种方案的根本区别在于 agent 跑在哪里：方案一 agent 就在那台电脑上，方案二靠你自己的 agent 连进网络，方案三让任何地方的 agent 通过 MCP 远程调用电脑。

| 维度 | AI 工具自带 | Tailscale + SSH | 远程 MCP（如 Machine Space） |
| --- | --- | --- | --- |
| 配置难度 | 低：装桌面 App、打开开关 | 高：组网、SSH 密钥、tmux 都要自己配 | 中：一条安装命令 + 配对码，容器模式要装 Docker |
| 能用的 agent | 只有自家的（Claude 或 Codex） | 能跑在终端里的 agent | 任何支持远程 MCP 的 agent，包括手机上的 Claude、ChatGPT |
| 从手机使用 | 支持（Dispatch、Remote Control） | 要用 SSH 客户端 | 支持，直接在手机上的 Claude 或 ChatGPT 里说 |
| 隔离 | 无，操作你真实的桌面 | 默认无，要自己配专用用户或容器 | 默认容器，只看到共享的文件夹 |
| 屏幕和浏览器 | 有，用你的真实桌面和登录状态 | 靠远程桌面软件 | 有，默认在容器里的桌面上；可以接管再交还 |
| 多人共用 | 不支持 | 只能管到网络层 | 支持，按角色分权，有活动记录 |
| 数据路径 | 经过 AI 厂商 | 点对点加密，不经过第三方 | 经过 AI 厂商和平台转发 |
| 支持的系统 | Claude：macOS、Windows；Codex：发布时仅 macOS | 几乎所有系统 | macOS、Linux、Windows |
| 费用 | 包含在 AI 订阅里 | Tailscale 个人版免费 | 有免费档，远程桌面要付费版 |
| 电脑离线时 | 任务停止 | 连不上 | 显示离线，重新上线后自动重连 |

## 怎么选

没有哪一种方案适合所有人，按你的情况来：

- **一个人、一台电脑、一个 AI 工具**：直接用 Claude 或 Codex 自带的功能。配置最少，还能用上你本机的登录状态。注意别让它碰敏感数据。
- **开发者，主要是在终端里干活**：Tailscale + SSH + tmux 最灵活，数据也最在自己手里。如果要让 agent 长时间无人值守地跑，建议给它单独的用户或虚拟机。
- **想在手机上的 Claude 或 ChatGPT 里直接用家里的电脑**：选远程 MCP。前两种方案都要你的 agent 跑在自己的机器上，这一种不用。
- **家里或团队里几个人共用一台电脑**：选远程 MCP。角色权限和活动记录在另外两种方案里都要自己搭。
- **想让 agent 放手去试，又不想把整台电脑交出去**：选带容器隔离的方案，或者在 Tailscale 方案里自己搭好容器。

这几种方案也可以混用：比如自己在桌前时用 Claude 的 computer use，出门后用远程 MCP 让家人的 agent 也能用这台电脑，内网里的其他设备再靠 Tailscale 连。

## 参考资料

- [Use computer use – Claude 帮助中心](https://support.claude.com/en/articles/14128542-use-computer-use)
- [Remote Control – Claude Code 文档](https://code.claude.com/docs/en/remote-control)
- [Codex for (almost) everything – OpenAI](https://openai.com/index/codex-for-almost-everything/)
- [Codex Cloud 的浏览器和桌面 – Neowin](https://www.neowin.net/news/openais-codex-cloud-can-now-use-a-browser-and-desktop-to-build-and-test-apps/)
- [Tailscale](https://tailscale.com)
- [设置用于 agentic coding 的远程服务器 – OpenReplay](https://blog.openreplay.com/zh/设置-remote-box-agentic-coding/)
- [Machine Space](https://machine.littlelittlecloud.com)

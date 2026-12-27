---
title: Machine Space：用手机在自己的电脑上开发
date: 2026-12-27
summary: 在手机上的 AI 应用里说要改什么，命令在你家里的电脑上执行。以 Kelivo 为例，讲怎么设置、怎么用。
---

假设你在外面吃饭，朋友发来消息：你的网站在手机上菜单点不开。项目在家里的电脑上，你手边只有手机。

家里的电脑已经放进了 [Machine Space](https://machine.littlelittlecloud.com)，所以你打开手机上的 AI 应用，直接说：

> **你**：我的网站在手机上菜单点不开，代码在 /shares/my-site，看看是什么原因。
>
> **Agent**：窄屏幕上，页头盖住了菜单按钮，所以点不到。改一下页头的样式就能修好。
>
> **你**：新开一个分支改，跑一遍测试，把 diff 给我看。
>
> **Agent**：修好了，已提交到 fix-mobile-menu 分支，测试通过。diff 如下：……

看代码、改代码、跑测试都在家里的电脑上进行。电脑不用开端口，也不用配 VPN。回到家，你看过这个分支再推送。

## 怎么设置

手机上支持远程 MCP 和 OAuth 登录的 AI 应用都可以。下面以 [Kelivo](https://github.com/Chevey339/kelivo) 为例：它是开源的，iOS 和 Android 都有，模型用你自己的 API key。

**1. 配对电脑。** 在 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space，添加电脑，在电脑上运行页面给出的命令。默认的 container mode 需要 Docker。

**2. 共享项目文件夹。** agent 只能看到你共享的文件夹：

```bash
msc share ~/repos/my-site --write   # 在容器里是 /shares/my-site
```

**3. 在 Kelivo 里连接。** 点「添加 MCP」，传输类型选 HTTP，服务器地址填：

```text
https://machine.littlelittlecloud.com/mcp
```

保存后点「OAuth 登录」，登录并选择 space，再为当前助手启用它。OAuth 设置保持「自动」。模型要选支持工具调用的。

## 需要知道的

- 跑得久的命令在锁屏后也会继续，之后再问结果就行。
- 你 `~/.ssh` 里的密钥和 Git 登录状态不会进入容器，所以推送要回到电脑上做。
- 容器里是 Linux，电脑是 Mac 或 Windows 时，依赖可能要在容器里重新安装。Xcode 这类工具要用 [host mode](/blog/zh/machine-space-instances)，它没有隔离。
- 建议在 Kelivo 里把工具设为「需要审批」。
- 电脑要开着，不能睡眠。

设置命令见 [使用场景页](https://machine.littlelittlecloud.com/use-cases/phone)，版本改动见 [更新日志](https://machine.littlelittlecloud.com/releases)。

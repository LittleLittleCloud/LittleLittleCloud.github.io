---
title: Machine Space：host mode 和 container mode
date: 2026-12-23
summary: 每台机器有两种模式：container mode 在电脑上的容器里工作，host mode 直接在电脑上工作。
---

Machine Space 的每台机器有两种模式。

**container mode（默认）**：agent 在电脑上的一个 Docker 容器里工作，碰不到电脑本身。命令、桌面、浏览器和远程桌面都直接可用，不用打开。

```bash
msc set mode container
msc set network on|off   # 容器能不能上网
msc set gpu on|off       # 容器能不能用 GPU
```

**host mode**：agent 直接在这台电脑上工作，用你真实的屏幕和浏览器登录状态。每样东西默认关着，只能在电脑上打开，可以限时。

```bash
msc set mode host
msc set shell on          # 运行命令
msc set computer on       # 鼠标、键盘和截图
msc set browser on --for 30   # 浏览器，30 分钟后自动关
```

适合大多数人的是 container mode；需要用到你自己的登录状态，或者电脑本身就是一台专门给 agent 用的虚拟机时，用 host mode。

完整改动见 [更新日志](https://machine.littlelittlecloud.com/releases)。

---
title: 如何用 Kelivo 和 Machine Space 在远程机器上开发
date: 2026-12-27
summary: 把 Kelivo 连到 Machine Space，模型就能在你的电脑或服务器上看代码、改代码、跑测试。一共三步。
---

把 [Kelivo](https://github.com/Chevey339/kelivo)（开源 AI 客户端，支持 iOS 和 Android）连到 [Machine Space](https://machine.littlelittlecloud.com)，模型就能在你的电脑或服务器上看代码、改代码、跑测试。不用开端口，不用配 VPN。

## 设置

**1. 配对机器。** 在 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space，添加电脑，在机器上运行页面给出的命令。默认需要 Docker。

**2. 共享项目文件夹。**

```bash
msc share ~/repos/my-site --write   # 在容器里是 /shares/my-site；不加 --write 就是只读
```

**3. 连接 Kelivo。** 点「添加 MCP」，传输类型选 HTTP，服务器地址填：

```text
https://machine.littlelittlecloud.com/mcp
```

保存后点「OAuth 登录」，选择 space。为当前助手启用这个服务器，并选一个支持工具调用的模型。

## 示例指令

```text
在 /shares/my-site 新开一个分支，修好失败的测试，跑一遍全部测试，把 diff 给我看。
```

## 注意

- 手机锁屏后，长命令会继续跑。
- 容器里没有 `~/.ssh` 和 Git 登录状态，推送要在机器上做。
- 容器里是 Linux。机器是 macOS 或 Windows 时，依赖可能要在容器里重装。Xcode 等本机工具要用 [host mode](/blog/zh/machine-space-instances)，它没有隔离。
- 想逐条确认命令，在 Kelivo 里把工具设为「需要审批」。
- 机器要开着，不能睡眠。

安装命令见 [使用场景页](https://machine.littlelittlecloud.com/use-cases/kelivo)，版本改动见 [更新日志](https://machine.littlelittlecloud.com/releases)。

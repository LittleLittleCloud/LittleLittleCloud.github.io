---
title: Machine Space：host mode 和 container mode
date: 2026-12-23
summary: msc 0.24–0.27：每台机器只有一种模式，container 或 host；一台电脑可以同时是一个 host 加几个 container。
---

msc 0.24–0.27 的改动。升级：`msc update`。

## 两种模式

- **container mode（默认）**：在电脑上的 Docker 容器里工作。命令、桌面（`computer`）、浏览器（`browser`）、远程桌面一直都有，只有 `msc set network` 和 `msc set gpu` 两个开关。
- **host mode**：直接在这台电脑上工作。`msc set shell|computer|browser on` 分别打开，默认都关，只能在电脑上开，可以加 `--for 30` 限时。
- 用 `msc set mode container|host` 切换。两种模式不会互相回退。
- Chrome 第一次用浏览器时才下载，同一台电脑上的容器共用一份；桌面第一次用到时才启动。

## 一台电脑，几台机器

- 一台电脑可以同时有最多一个 host 实例和多个 container 实例，每个都是 space 里一台独立的机器，可以加进不同的 space。
- `msc pair --container [--name 名字]`、`msc pair --host`、`msc instances`、`msc remove`、`msc rename`；针对某个实例的命令加 `-i 名字`。
- 一个后台服务管所有实例，`msc update` 一次全部升级。
- 容器默认平分 Docker 的内存和 CPU；GPU 同一时间只给一个容器，共用要每个都设 `msc set gpu shared`。
- 容器之间互相看不到。host 实例开了 shell 能看到所有容器，所以已有其他实例时，配对 host 或打开它的 shell 会先确认。
- 同一个 space 里，卡片和 `status` 会标出同一台电脑上的机器；不同 space 之间对不上。
- container 实例的 `power` 只重启、停止它自己的容器；只有 host 实例能重启整台电脑。

## 升级说明

- 原来的配对自动搬进 `~/.agent-space/instances/default`，容器重建一次。原来开了 shell 的变成 host mode，开关保留。
- 已知问题：新加容器后，已在跑的容器要重启才用新的平分额度，暂时手动 `msc restart`（[#175](https://github.com/LittleLittleCloud/agent-space/issues/175)）。Windows 上的多实例还没真机测过。

完整更新见 [更新日志](https://machine.littlelittlecloud.com/releases)。

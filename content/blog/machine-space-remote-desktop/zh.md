---
title: Machine Space 远程桌面：在浏览器里看 agent 干活
date: 2026-12-22
cover: /blog/machine-space-remote-desktop/cover-zh.png
summary: 现在每台电脑的工作容器里可以开一个桌面，agent 在上面用鼠标、键盘和 Chrome，space 里的人在浏览器里实时看着它干活。遇到登录或验证码，owner 和 admin 可以接过键鼠自己点，手机上也能操作。这篇讲怎么用、大概怎么实现的，以及接下来打算做什么。
---

[上一篇](/blog/zh/machine-space-update)讲了 agent 怎么看屏幕、用浏览器：`computer` 和 `browser` 两个工具，用的是电脑真实的桌面和登录状态，所以只有坐在电脑前的人能打开。

用了一段时间，有两件事一直不太舒服：

- **看不到 agent 在干什么。** 它点了什么、打开了哪个网页，我只能事后翻截图。
- **卡在登录上就没办法了。** 网站要登录、要验证码，agent 只能停下来，告诉我它卡住了。我还得走到那台电脑前面。

这一轮加了远程桌面：每台电脑的工作容器里可以开一个桌面，agent 在上面操作，space 里的人在浏览器里实时看着；需要的时候，接过鼠标和键盘自己点。

## 怎么用

### 在电脑上准备

> 更新（12 月 23 日）：从 msc 0.24 起，桌面和浏览器不再需要单独打开，下面按新的用法写。

容器模式（默认）下，桌面和 Chrome 一直都在，不用打开任何开关。在电脑上运行：

```bash
msc update
msc status     # Settings 一行显示 container 就可以了
```

第一次启动时，电脑上要构建带桌面的镜像，几分钟。Chrome 在 agent 第一次用浏览器时才下载，约 210 MB。之后的远程桌面、`computer` 和 `browser` 都直接可用。

如果这台电脑是主机模式（`msc set mode host`，直接在电脑上工作，没有容器），就没有容器桌面，`computer` 和 `browser` 用的是电脑本身的屏幕和 ego lite，要在电脑上用 `msc set computer on`、`msc set browser on` 单独打开。

从 msc 0.27 起，一台电脑还可以再加几个容器，每个都是 space 里一台独立的机器，有自己的桌面和浏览器，也可以加入不同的 space：

```bash
msc pair --container --name sandbox-2     # 再加一个容器，按提示配对
msc instances                             # 列出这台电脑上的所有实例
```

在容器模式下：

- agent 的 `computer` 工具会在这个容器桌面上操作，不再碰你自己的桌面。
- `browser` 工具会用桌面上的 Chrome，登录状态存在容器的数据卷里，重建容器也不会丢。

### 在浏览器里看

space 页面上，这台电脑的卡片会多一个「打开远程桌面」。点进去就能看到容器里的桌面，agent 正在做什么都在上面。

![远程桌面里的 Chrome，agent 打开了 Machine Space 的更新日志](/blog/machine-space-remote-desktop/desktop.png)

页面上有几个按钮：

- **接管 / 交还**：space 的成员都能看，owner 和 admin 还可以接管键鼠。接管期间，agent 的 `computer` 工具不能点击和打字，只能截图，`status` 里也能看到是谁在用。点「交还」后，agent 才能继续操作。
- **剪贴板**：接管时可以把文字发到远程桌面，在那边用 Ctrl+V 粘贴。远程桌面上复制的东西，也会出现在这里。
- **打开声音**：默认没有声音，点了才开始传。
- **全屏**。

手机上也能用：点一下是单击，两指点一下是右键，两指滑动是滚动。手机键盘不会自己弹出来，所以页面上多了一个「键盘」按钮。

### agent 怎么把事情交给人

agent 遇到自己做不了的事，比如登录、验证码，可以调用 `browser handoff`，或者带上原因调用 `desktop` 工具。这会返回远程桌面的链接，并通知 space 里的成员。你点开链接，接管，登录，交还，agent 接着做。

打开、接管、交还、关闭，都会记在 space 的活动记录里。

## 大概是怎么实现的

![远程桌面的数据路径：浏览器里的 noVNC 经 Cloudflare 上的 MachineDO 转发，到电脑上的 msc，再用 docker exec 接到容器里的 VNC 服务；agent 的工具走同一条控制连接](/blog/machine-space-remote-desktop/diagram-zh.svg)

协议用的是 VNC，浏览器里是 [noVNC](https://github.com/novnc/noVNC)。

**电脑上没有开放任何端口。** 容器里的 VNC 服务只监听容器自己的 127.0.0.1。有人打开远程桌面时，space 通过已有的控制连接通知 msc，msc 再主动连出去一条 WebSocket，然后用 `docker exec … socat` 接到容器里的 VNC 端口。中间的 Cloudflare 只是原样转发字节，不解析 VNC。

**只能看的人，在容器里就是只读的。** 容器里有两个 VNC 服务：

- 一个可以操作，用的是 TigerVNC 的 Xvnc，它本身也是 X 服务器。
- 一个只读，用的是带 `-viewonly` 的 x11vnc，看的是同一块屏幕。

普通成员连到只读的那个，owner 和 admin 连到可操作的那个。所以就算有人改了网页，也操作不了。

**画面、声音和控制在一条连接里。** 每条消息的第一个字节标明它属于哪个频道：

- 0 是画面，也就是 VNC 本身；
- 1 是声音，PulseAudio 录下来的 24 kHz 单声道；
- 2 是控制，比如开关声音。

只有在有人点了「打开声音」之后才录音，没声音的时候也不发。

**转发放在已有的 MachineDO 里。** 每台电脑在 Cloudflare 上本来就有一个 Durable Object，负责和 msc 的控制连接。我考虑过给每个远程桌面会话单独建一个，最后还是先复用现有的这个：不用新的类和迁移，而且实测有人看的时候，agent 的工具调用一点也没变慢。以后要支持很多人同时看，或者录屏，再拆出去。

**agent 的鼠标和键盘是自己写的。** 一开始我想直接用 [cua](https://github.com/trycua/cua)，但它新的守护进程是 FSL 许可，不允许用在我这种商业服务里。老的 Python 版本加上依赖大约 1 GB，在容器里打字也打不进终端。看了一圈开源项目，大家其实都是 XTest 加截图，所以我在 msc 里直接写了一个 `msc desktop`：用 libX11 和 libXtst 点击、拖动、滚动、按组合键，输入任意 Unicode 文字，中文也可以，截图存成 PNG。整个桌面加起来，镜像只比原来大 0.22 GB。

**浏览器是 Chrome for Testing。** 这是 Playwright 和 Puppeteer 下载的那个版本，有 Linux arm64，Apple Silicon 上的 Docker 也能用。Google 的正式版 Chrome 在 Linux 上没有 arm64，Ubuntu 的 Chromium 又只有 snap，在容器里跑不了。

- msc 在你的电脑上下载一个固定版本，核对校验值，我们自己不分发。
- 下载后只留中英文语言包，解压后大约 460 MB，agent 第一次用浏览器时才下，同一台电脑上的容器共用一份。
- `browser` 工具通过 DevTools 协议驱动它。容器本身就是沙箱，所以 Chrome 用 `--no-sandbox` 运行。

**延迟。** 我在预览环境里量过，浏览器和电脑在同一个地方：

- 按一个键，到画面上出现，中位数大约 0.1 秒。
- 画面一直在变的时候是每秒 30 帧，最多大约 8.5 Mbit/s。
- 画面不动的时候几乎没有流量。

看 agent 干活、接过来登录完全够用；看视频还不行。

## 几个踩过的坑

自己用的时候，修了几个只在真实环境里才会出现的问题：

- **远程桌面打不开。** 每次 agent 操作前，msc 都会连一下 VNC 端口，确认桌面活着。Xvnc 把这种连上就断开的连接当成登录失败，满 5 次就拉黑。现在改成查 `/proc/net/tcp`，看端口有没有在监听，不再真的去连。
- **有的 Linux 电脑没声音。** 容器在 Linux 上用电脑自己的用户身份运行，用户 ID 不是 1000 的时候，PulseAudio 不肯用不属于自己的目录。CI 的机器正好是 1001，所以测出来了。
- **升级后 msc 卡住。** 构建镜像时，Docker Desktop 的密码助手进程没退出，还占着 msc 的输出管道，msc 一直在等它。现在 msc 只等程序本身退出。
- **iPhone 上一片黑。** 画面其实一直在传，但 noVNC 的容器高度在 WebKit 里算出来是 0，画布被缩到看不见。iPhone 上的 Chrome 底层也是 WebKit，所以两个浏览器都黑；电脑上的 Safari 也一样。改成绝对定位就好了。

## 接下来

- **电脑自己的桌面。** 现在远程桌面只能看容器里的桌面。下一步是看电脑本身的桌面：macOS 用系统自带的屏幕共享，Linux 用 x11vnc 或 wayvnc，Windows 用 VNC 服务。不用 RDP，因为它会把电脑前的人踢下线。
- **更流畅的画面。** VNC 适合看和点，不适合看视频，离得远的时候帧率也会掉。以后可能换成 WebRTC 加 H.264。
- **多人同时看和录屏。** 到那个时候，再把转发从 MachineDO 里拆出来，单独放一个 Durable Object。
- **Windows 上的 Docker Desktop。** 还没测过，可能有坑。
- **工具调用更快。** 现在 agent 每次调 `computer` 大约 0.6 秒，一半多是平台自己的固定开销，跟远程桌面无关，所有工具都受影响，要查清楚。
- **清理旧镜像。** msc 每次升级都会留下旧的工作镜像，要能自动清掉。

## 最后

Machine Space 一开始只能让 agent 跑命令，后来能看屏幕、用浏览器，现在人和 agent 可以看着同一块屏幕，轮流用同一套键鼠。agent 卡住的时候，不用再走到电脑前面了，手机上点开链接就能接手。

已经在用的电脑，运行 `msc update` 就能试，容器模式下桌面一直都在。还没用过的话，去 [Machine Space](https://machine.littlelittlecloud.com) 建一个 space。每个版本改了什么，在 [更新日志](https://machine.littlelittlecloud.com/releases) 里。

> **写在后面**：Agent Space 是我的业余项目，没有 SLA，不保证一直在线。欢迎反馈，可以发邮件到 [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com) 找我。

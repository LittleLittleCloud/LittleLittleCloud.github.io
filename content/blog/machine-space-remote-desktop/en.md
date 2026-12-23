---
title: "Machine Space remote desktop: watch the agent work from your browser"
date: 2026-12-22
cover: /blog/machine-space-remote-desktop/cover-en.png
summary: Each computer's work container can now run a desktop. The agent uses its mouse, keyboard and a Chrome there, and people in the space watch live in the browser. When a site wants a sign-in or a captcha, an owner or admin takes over the mouse and keyboard, from a phone too. This post covers how to use it, roughly how it works, and what's next.
---

[Last time](/blog/en/machine-space-update) I wrote about letting agents see the screen and use a browser: the `computer` and `browser` tools, which act on the computer's real desktop and logins, so only the person at the computer can turn them on.

After using them for a while, two things kept bothering me:

- **I couldn't see what the agent was doing.** What it clicked, which page it opened: I only found out afterwards, from screenshots.
- **A sign-in stopped everything.** When a site wanted a login or a captcha, the agent could only stop and tell me it was stuck, and I had to walk over to that computer.

This round adds a remote desktop. Each computer's work container can run a desktop; the agent works on it, and people in the space watch live in the browser. When needed, they take over the mouse and keyboard and do the step themselves.

## How to use it

### Set it up at the computer

> Update (December 23): since msc 0.24 the desktop and the browser don't need turning on; this section describes how it works now.

In container mode (the default), the desktop and Chrome are always there, with no switch to turn on. On the computer:

```bash
msc update
msc status     # the Settings line should say container
```

The first start builds the image with the desktop on the computer, which takes a few minutes. Chrome downloads the first time the agent uses the browser, about 210 MB. After that the remote desktop, `computer` and `browser` all just work.

If the computer is in host mode (`msc set mode host`: work happens directly on the computer, with no container), there's no container desktop; `computer` and `browser` use the computer's own screen and ego lite, and each is turned on at the computer with `msc set computer on` and `msc set browser on`.

Since msc 0.27 a computer can also hold more containers. Each is a separate machine in a space, with its own desktop and browser, and can join a different space:

```bash
msc pair --container --name sandbox-2     # add another container, then pair it
msc instances                             # list this computer's instances
```

In container mode:

- The agent's `computer` tool acts on this container desktop, not on your own.
- The `browser` tool uses the Chrome on that desktop. Its logins live in the container's data volume, so they survive a recreated container.

### Watch it in the browser

On the space page, the computer's card gets an **Open remote desktop** button. It shows the container's desktop, with whatever the agent is doing.

![Chrome on the remote desktop, where the agent opened Machine Space's release notes](/blog/machine-space-remote-desktop/desktop.png)

The page has a few buttons:

- **Take over / Hand back**: every member of the space can watch; owners and admins can also take over the mouse and keyboard. While they have it, the agent's `computer` tool can't click or type (screenshots still work), and `status` shows who has it. After **Hand back**, the agent can act again.
- **Clipboard**: while you have control, send text to the remote desktop and paste it there with Ctrl+V. What's copied on the remote desktop shows up here too.
- **Sound on**: there's no sound until you turn it on.
- **Full screen**.

It works on a phone too: a tap is a click, a two-finger tap is a right click, and a two-finger swipe scrolls. A phone's keyboard won't come up on its own, so the page has a **Keyboard** button.

### How the agent hands a step to a person

When the agent hits something it can't do, like a sign-in or a captcha, it calls `browser handoff`, or the `desktop` tool with a reason. That returns the remote desktop's link and notifies the members. You open the link, take over, sign in, hand back, and the agent carries on.

Opening, taking over, handing back and closing all go into the space's activity log.

## Roughly how it works

![The remote desktop's data path: noVNC in the browser goes through MachineDO on Cloudflare to msc on the computer, which reaches the VNC server in the container with docker exec; the agent's tools use the same control connection](/blog/machine-space-remote-desktop/diagram-en.svg)

The protocol is VNC, with [noVNC](https://github.com/novnc/noVNC) in the browser.

**No port is opened on the computer.** The VNC servers in the container listen only on the container's own 127.0.0.1. When someone opens the remote desktop, the space tells msc over the existing control connection; msc dials out a WebSocket and uses `docker exec … socat` to reach the VNC port in the container. Cloudflare in the middle only passes bytes through; it never parses VNC.

**Watch-only is enforced in the container.** There are two VNC servers:

- One you can control: TigerVNC's Xvnc, which is also the X server.
- One that's read-only: x11vnc with `-viewonly`, on the same screen.

Members connect to the read-only one; owners and admins to the one you can control. So even a modified web page can't send input.

**Picture, sound and control share one connection.** The first byte of every message names its channel:

- 0 is the picture, which is VNC itself;
- 1 is sound, recorded by PulseAudio as 24 kHz mono;
- 2 is control, such as turning sound on or off.

Sound is only recorded after someone presses **Sound on**, and nothing is sent while it's silent.

**The relay lives in the existing MachineDO.** Each computer already has a Durable Object on Cloudflare that holds msc's control connection. I considered a separate one per remote desktop session, but reused the existing one for now: no new class or migration, and in measurements the agent's tool calls didn't slow down at all while someone was watching. If it ever needs many viewers at once, or recording, it moves out.

**The agent's mouse and keyboard are my own code.** At first I wanted to use [cua](https://github.com/trycua/cua) directly, but its new daemon is under the FSL license, which rules out a commercial service like mine. The older Python version is about 1 GB with its dependencies, and its typing didn't reach a terminal in the container. Looking around, the open-source projects all come down to XTest plus a screenshot, so I wrote `msc desktop` inside msc: it uses libX11 and libXtst to click, drag, scroll, press key combinations and type any Unicode text (Chinese included), and saves screenshots as PNG. The whole desktop adds only 0.22 GB to the image.

**The browser is Chrome for Testing.** It's the build Playwright and Puppeteer download, and it has Linux arm64, so it runs in Docker on Apple Silicon. Google's regular Chrome has no Linux arm64 build, and Ubuntu's Chromium is a snap, which can't run in a container.

- msc downloads a pinned version on your computer and checks it against a checksum; I don't redistribute it.
- After the download it keeps only the English and Chinese language packs, about 460 MB unpacked. It downloads the first time the agent uses the browser, and the containers on one computer share it.
- The `browser` tool drives it over the DevTools protocol. The container is the sandbox, so Chrome runs with `--no-sandbox`.

**Latency.** I measured it on the preview site, with the browser and the computer in the same place:

- A key press shows up on screen in about 0.1 s (median).
- A constantly changing screen runs at 30 frames per second, at most about 8.5 Mbit/s.
- A screen that doesn't change sends almost nothing.

That's plenty for watching the agent and taking over to sign in; it's not good enough for video yet.

## A few things that broke

Using it for real turned up a few problems that only show up outside tests:

- **The remote desktop stopped opening.** Before each agent action, msc connected to the VNC port to check the desktop was alive. Xvnc counts a connection that closes right away as a failed login, and blocks the address after 5 of them. Now msc reads `/proc/net/tcp` to see whether the port is listening, instead of connecting.
- **No sound on some Linux computers.** On Linux the container runs as the computer's own user, and when that user's ID isn't 1000, PulseAudio refuses to use a folder it doesn't own. CI's machines happen to use 1001, which is how it showed up.
- **msc hung after an update.** While building the image, Docker Desktop's credential helper process never exited and kept msc's output pipe open, so msc kept waiting for it. Now msc only waits for the program itself to exit.
- **Black screen on iPhone.** The picture was arriving all along, but WebKit computed noVNC's box as 0 px high, so the canvas was scaled to nothing. Chrome on iPhone also uses WebKit underneath, so both browsers were black, and so was Safari on a Mac. Positioning the box absolutely fixed it.

## What's next

- **The computer's own desktop.** Today the remote desktop shows only the container's desktop. Next is the computer's own: macOS's built-in Screen Sharing, x11vnc or wayvnc on Linux, and a VNC server on Windows. Not RDP, because it signs out the person at the computer.
- **A smoother picture.** VNC is fine for watching and clicking, not for video, and the frame rate drops over long distances. WebRTC with H.264 may replace it later.
- **Several viewers and recording.** At that point the relay moves out of MachineDO into a Durable Object of its own.
- **Docker Desktop on Windows.** Not tested yet; there may be surprises.
- **Faster tool calls.** Each `computer` call takes about 0.6 s today, more than half of it a fixed overhead in the platform itself. That has nothing to do with the remote desktop and slows every tool, so I want to find out why.
- **Cleaning up old images.** Each msc update leaves an old work image behind; those should be removed automatically.

## Wrapping up

Machine Space started out running commands for agents, then learned to see the screen and use a browser. Now a person and an agent can look at the same screen and take turns with the same mouse and keyboard. When the agent gets stuck, nobody has to walk over to the computer; opening a link on a phone is enough.

On a computer that's already set up, run `msc update` to try it; in container mode the desktop is always there. If you haven't used it yet, create a space at [Machine Space](https://machine.littlelittlecloud.com). What changed in each version is in the [release notes](https://machine.littlelittlecloud.com/releases).

> **One more thing:** Agent Space is a side project of mine. There's no SLA and no promise it stays up. Feedback is welcome: email me at [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com).

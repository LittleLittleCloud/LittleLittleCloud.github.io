---
title: "Machine Space update: no Docker needed, and agents can see the screen"
date: 2026-12-12
cover: /blog/machine-space-update/cover-en.png
summary: After the last post I used Machine Space on my own Windows box and Mac for a few days and made a round of changes. The connector is now one small program, msc, with no Node and optionally no Docker. Agents can see the screen and use a browser. And what a computer allows is decided only at that computer.
---

[Last time](/blog/en/machine-space) I wrote about why I built Machine Space: put the Windows desktop and the MacBook Pro at home in one space, so my friend and I can each use them through our own agents.

I've used it every day since, and ran into plenty of rough edges. Over the last few days I made a round of changes, v0.9 through v0.13, and that round is done now. Here's what changed and why.

## The connector is now one small program: msc

Pairing used to mean running `npx`, so the computer needed Node 22 first. That's an odd thing to ask of someone who just wants to lend their computer to an agent.

Now the connector is a single small program called msc, for macOS, Windows and Linux, with no runtime to install. The space page gives you a one-line install command. On macOS and Linux it's:

```bash
curl -fsSL https://agentspace.littlelittlecloud.com/connector/install.sh | sh -s -- pair <CODE> --server https://agentspace.littlelittlecloud.com
```

On Windows it's one line of PowerShell you can copy from the page. A few things came along with it:

- **Pair from the computer.** Run `msc pair --server <address>` and it shows a code. Enter it under Add a computer on the space page. Pairing with a code from the web page still works too.
- **A terminal app you can click around in.** Run `msc` on its own to see the computer's status, pairing, shared folders, checks and log.
- **When something's wrong, it tells you what to do.** `msc doctor` on the computer, or the new `diagnose` tool for agents, checks Docker, the container, network, GPU, disk and the connection one by one, and says how to fix each problem. If the computer is offline, `diagnose` tells you what the space last knew.
- **Updates wait for you.** When there's a newer version, the terminal app, `msc doctor` and the space page say so, and `msc update` installs it. It never updates on its own.

Computers connected with the old `npx` command keep working. To switch to msc, run the install command from the space page once. The pairing, shared folders and job history all stay.

## Letting agents see the screen and use a browser

Running commands only gets you so far. Some apps only have a GUI, and some websites need you to be logged in. So I added two tools:

- `computer`: the agent sees the computer's screen and uses its mouse and keyboard.
- `browser`: the agent browses in ego lite, with the computer's own logins.

These can do far more than running commands, on my real desktop with my real logins. So they come with strict rules:

- They're off by default, and only the person sitting at the computer can turn them on: `msc allow computer` or `msc allow browser`. Nobody in the space can, not even the owner.
- You can turn them on for a little while, like `msc allow computer --for 10`, which turns it off again after 10 minutes. `msc deny` turns them off any time.
- msc's screen shows whether the space used them in the last minute, with a Stop button right there.
- Only the owner's and admins' agents can call these two tools.

Computer use runs [cua](https://github.com/trycua/cua)'s computer-server, which `msc allow computer` installs for you. On a Mac you need to allow msc under Screen Recording and Accessibility. `msc doctor` checks both, and `msc test computer` takes one screenshot to try the whole thing end to end.

## Running commands without Docker

Last time I said agent commands run inside a locked-down container. That's still the default, but I quickly hit cases where a container didn't fit:

- I wanted to give an agent a computer of its own, like a macOS virtual machine on my Mac. The VM is already isolated, so wrapping Docker around it only adds weight.
- Some things can't be done in a container at all, like building with Xcode on a Mac or using tools that only exist on Windows.

So now commands can run directly on the computer. Same rule as before: it can only be turned on at the computer. Run `msc allow shell` and that computer's commands run directly on it, starting in `~/AgentSpace/<name>`. `msc deny shell` goes back to the container.

On Windows, commands run with PowerShell 7 (pwsh) instead of bash. The exit code follows the last statement, just like bash, and stopping a job ends every process it started.

This also means msc no longer needs Docker to join a space. A computer without Docker can still pair, then use computer use, browser use, or `msc allow shell` to run commands directly.

Last time I wrote that "apart from those few power actions, nothing from the space runs directly on my computer." That sentence now needs a condition: unless the person at the computer turns it on. What I'd recommend is running a virtual machine with its own msc, added to the space as a separate computer. Then nothing an agent does can touch your own desktop.

## What a computer allows is decided at that computer

The computer cards on the space page used to have a few switches: network, GPU, run commands directly. But after you turned on running commands directly on the web page, you still had to go to the computer and run `msc allow shell`. One setting in two places, and when they disagreed, nobody could tell what state the computer was really in.

So I made the rule simple: what a computer allows is decided only by the person sitting at it.

- Network and GPU are set with `msc set network on|off` and `msc set gpu on|off`, or by clicking in msc's screen.
- Where commands run is decided by `msc allow shell`.
- Computer use and browser use, as above, can only be turned on at the computer too.

The cards on the space page now just show things: whether commands run in the container or directly, whether network and GPU are on, and whether computer use and browser use are on, with the ones that are on highlighted. The cards are a lot more compact than before, too.

Admins in a space can now manage computers just like the owner: add them, make pairing codes, remove them, reboot and shut them down. But they can't change the computer's own settings. Those belong to the person at the computer.

## A few things I tripped over

Using it myself turned up plenty I hadn't thought of:

- **Two msc fighting over one connection.** On Windows I started a second msc over SSH, on top of the one that starts at login. Both connected to the space as the same computer and kept kicking each other off, filling the log with "Replaced by a newer connection." Now each computer runs only one msc. A second one sees the first is already running and exits.
- **Programs installed a minute ago not found.** After I installed ego lite on Windows, msc still couldn't find it, because msc's PATH was the one it got at login. Now msc reads PATH from the registry again before it starts a program, so there's no need to sign out and back in.
- **Macs can't pass a GPU into a container.** A Mac with the GPU setting on used to fail to start its container. Now the container starts without the GPU, `status` says why, and `msc doctor` says what to do.
- **Networks that block PyPI.** Computer use installs cua from PyPI, and some networks block it, so computer use can't be installed there yet. That one isn't solved.

## The tools today

| Tool | Who can use it | What it does |
| --- | --- | --- |
| `status` | viewer and up | which machines there are, whether they're online, how busy they are, what's running, and each computer's settings |
| `exec` | member and up | run a command (bash in the container, pwsh when running directly on Windows). If it finishes within 30 seconds you get the output, otherwise it moves to the background |
| `exec_output` | member and up | read a background job's output |
| `exec_kill` | member and up | stop a job |
| `diagnose` | member and up | check what's wrong with the computer, with what to do about each problem |
| `power` | admin and up | reboot, shut down, sleep or lock, after confirming |
| `computer` | admin and up | see the screen and use the mouse and keyboard, once the person at the computer turns it on |
| `browser` | admin and up | browse in ego lite with the computer's logins, once the person at the computer turns it on |

## That's it

After this round, the idea behind Machine Space is the same: pair each computer once, then share the space like you'd share a folder. Two things changed. It's easier to start, with no Node and optionally no Docker. And the boundary is clearer: what a computer allows is up to the person sitting at it.

If a computer is already connected, run `msc update` there once. If it's still on the `npx` version, run the install command from the space page. And if you haven't tried it yet, create a "shared computer" space on [Agent Space](https://agentspace.littlelittlecloud.com). The details of each version are in the [release notes](https://agentspace.littlelittlecloud.com/releases).

> **One more thing:** Agent Space is a side project of mine. There's no SLA and no promise it stays up. Feedback is welcome: email me at [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com).

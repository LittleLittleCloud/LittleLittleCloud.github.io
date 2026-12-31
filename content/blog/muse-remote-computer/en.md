---
title: Let Muse use your computer at home, without Tailscale
date: 2026-12-31
summary: Meta's Muse runs in the cloud and can't reach a computer at home. Ask it to add Machine Space as a custom connector, and Muse on your phone can run commands, check on jobs and use a browser on your own computer. No Tailscale, no VPN, no open ports.
---

[Muse](https://muse.ai) is Meta's personal AI agent. It works from a computer of its own in Meta's cloud, and that computer is not on your home network, so Muse can't reach a computer in your house by itself.

The usual answer is Tailscale or a VPN that puts both computers on one network, but the computer Muse works from is Meta's, not yours. [Machine Space](https://machine.littlelittlecloud.com) turns the connection around: the computer at home dials out.

## What it looks like

Ask Muse on your phone what is running on bigmiao, and it checks the Windows PC at home:

![Muse answers: the HENETs job has just finished, 46 TCGA slides with 0 errors in 22 hours 16 minutes; ComfyUI is still running on port 8188, with the GPU idle but 17.8 GB of video memory in use](/blog/muse-remote-computer/status.jpg)

Ask it what Machine Space lets it do, and it can tell you that too: commands, the desktop and the browser all run in a Linux container on that computer, never on the Windows host itself.

![Muse describes the machine's settings: the docker backend, so exec, computer and browser run only in the container; the shared folder /shares/repos is writable and every command is recorded](/blog/muse-remote-computer/permissions.jpg)

(The screenshots are in Chinese.)

## Setup

**1. Pair the computer.** Create a space on [Machine Space](https://machine.littlelittlecloud.com), add a computer, run the command the page shows on that computer and enter the code. The default container mode needs Docker.

**2. Ask Muse for a custom connector.** Muse has no menu for adding an MCP server. Open a new chat in the Muse app or at [muse.ai](https://muse.ai) and send:

```text
Create a custom connector for Machine Space. It is a remote MCP server over streamable HTTP at https://machine.littlelittlecloud.com/mcp and it signs in with OAuth.
```

**3. Sign in and approve.** When Muse shows the connector card, tap **Connect**, sign in to Machine Space and choose your space. Muse tries the tools once; approve each call in the Sentinel dialog when it asks.

## Example prompt

```text
What is running on studio-mac right now? Has my long job finished, and how much GPU memory is in use?
```

## How it works

msc, the connector on the computer, starts at login and opens a WebSocket out over HTTPS, the same way a browser opens a web page, so nothing changes on your router. The connection stays open, checks in every 30 seconds and reconnects by itself.

Muse calls Machine Space's tools, Machine Space passes each request down that connection, msc runs it in the container, and the result comes back the same way. The computer opens no port, so nothing outside can connect to it.

## Good to know

- Meta doesn't review custom connectors. Read the command in each Sentinel approval before you allow it.
- Muse also has a browser of its own. To use the one on your computer, say in the prompt that it should use Machine Space.
- By default the agent works in a container with its own desktop and Chrome. It sees only the folders you share, not your screen or your logins.
- The computer must be on and awake.

Full steps and install commands: [the Muse guide](https://machine.littlelittlecloud.com/use-cases/muse).

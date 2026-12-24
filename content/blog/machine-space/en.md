---
title: "Machine Space: one space for all my machines"
date: 2026-12-08
cover: /blog/machine-space/cover-en.png
summary: "An overview of Machine Space: put all your computers in one space, and all your agents share them to run commands, see the screen and use a browser, while you watch on a remote desktop. Why I built it, what it can do and how to set it up."
---

This is an overview of Machine Space: why I built it, what it can do, how to set it up, and what agents can touch. It describes the version as of December 24, 2026. The posts linked at the end go into each feature.

## Why I built this

I have two computers at home. A Windows desktop with a GPU that I use for running models, and a MacBook Pro I write code on.

What I wanted was simple: open one agent and use both machines. In the same conversation, have it kick off a GPU job on Windows, then come back to the Mac and edit some code. I didn't want a separate tool and a separate setup for each machine.

I also use more than one agent: Claude, ChatGPT and Muse. I want them all to share the same set of machines. Whichever agent I open, it should see these two computers and pick up the same files and environment, without me setting everything up again for each one.

I looked around, didn't find anything that handled both well, and ended up building Machine Space. It's built on [Agent Space](https://agentspace.littlelittlecloud.com) and lives at [machine.littlelittlecloud.com](https://machine.littlelittlecloud.com).

## What's annoying about SSH

Plenty of AI agents can drive a remote machine over SSH now. But SSH is one agent to one machine, and for me that got old fast:

- Every agent needs setting up for both machines. Switch agent tools, or add one, and I'm typing in hosts, accounts and keys for both machines again.
- Agents outside my home can't get in. My computers sit behind NAT, so an agent running in the cloud or on another network needs open ports, a tunnel or a VPN to reach them over SSH. All a hassle, and all of them expose the machines more.
- It gives away too much. Even once an agent is in, SSH hands over a full shell that can see every file and key on the machine. I really only want agents working in one folder.
- Nobody can see what's going on. Which agent ran what on which machine, and whether it finished, only shows up in that agent's own chat.

## What I did: put the machines in a space

Agent Space is already built for a few people using the same data through their own agents. Each space has members, roles and an MCP endpoint, and any agent that speaks MCP can plug into it. Machine Space lets a space hold computers too, and one space can hold several.

So agents don't have to connect to each machine on their own anymore. Everyone connects to the same space.

![Before: every agent needs SSH set up for each machine, and an agent outside my LAN can't get in. With Machine Space: both machines are in one space, and all my agents connect to it and share them](/blog/machine-space/diagram-en.svg)

Here's how I use it:

1. I ran the pairing command once on the Windows box and once on the Mac. Both machines are now in the same space.
2. I plugged the space's MCP endpoint into my agent, and that one agent can see and use both machines.
3. When I switch agents or add another one, I plug in the same MCP endpoint. Nothing changes on the machines, and it works from any network.

## What it can do now

- **Run commands.** An agent can run commands on any of the machines. Long ones move to the background and the space tells everyone when they finish. Jobs can use the GPU.
- **See the screen and use a browser.** Agents can handle apps that only have a graphical interface, and work that means clicking around a website.
- **Two modes.** In container mode (the default), commands, the desktop and the browser all live in a Docker container on the computer, and the agent can't touch the computer itself. In host mode the agent works directly on the computer, with your real screen and browser logins and no Docker; commands, screen and browser start off and are each turned on at the computer. See [host mode and container mode](/blog/en/machine-space-instances).
- **Remote desktop.** Click "Open remote desktop" on the space page and watch the agent work in the container, live in your browser or on your phone. When it hits a login or a captcha, an owner or admin can take over the mouse and keyboard, then hand them back. See [remote desktop](/blog/en/machine-space-remote-desktop).
- **Several machines on one computer.** One computer can hold one host and any number of containers at once. Each is a separate machine and can join a different space, so you could use one container for work and another for your own projects.

![Chrome on the remote desktop, where the agent opened the Machine Space release notes](/blog/machine-space-remote-desktop/desktop.png)

## How to set it up

**Pairing is one command.** Add a computer on the space page and you get a pairing code that works once, for 10 minutes. Then run the install command from the page on that computer. On macOS and Linux it's:

```bash
curl -fsSL https://machine.littlelittlecloud.com/connector/install.sh | sh -s -- pair <CODE> --server https://machine.littlelittlecloud.com
```

On Windows it's one line of PowerShell, also ready to copy from the page. It installs a small program called msc, pairs the computer, and sets up a service that starts when you log in. No admin rights needed. The default container mode needs Docker; there's no other runtime to install.

After that, running `msc` on its own opens a terminal UI with the computer's status, shared folders and log. `msc doctor` checks what's wrong, and `msc update` upgrades it.

**No ports to open.** msc connects out to the cloud and keeps a WebSocket open, and agent requests come in through the space. So it's fine that my computers are behind NAT: no public IP, port forwarding or VPN, and agents can use them from anywhere. When nobody's using it, the connection hibernates and costs next to nothing.

**Every agent gets the same tools:**

| Tool | Who can use it | What it does |
| --- | --- | --- |
| `status` | viewer and up | see which machines there are, whether they're online, how much memory and CPU they have and what's running |
| `exec` | member and up | run a command. It waits 30 seconds by default: if the command finishes you get the output, otherwise it moves to the background |
| `exec_output` | member and up | read a background job's output |
| `exec_kill` | member and up | stop a job |
| `diagnose` | member and up | check what's wrong with the machine, with a suggestion for each problem |
| `desktop` | member and up | get the remote desktop link, and notify the space's members when a person is needed |
| `computer` | admin and up | see the screen and use the mouse and keyboard |
| `browser` | admin and up | open pages, click and fill in forms in a browser |
| `power` | admin and up | restart or stop the container in container mode; reboot, shut down, sleep or lock in host mode. Asks for confirmation first |

**Everyone sees background jobs.** Long jobs move to the background, and when one finishes the space tells its members. Each machine runs up to 4 jobs at a time, finished jobs stick around for 7 days, and the space's activity feed shows who ran what and when.

## What agents can touch

With several agents on my computers, what I care about most is what they can reach. So for everyday use I recommend container mode, where everything an agent does stays inside a locked-down container.

- The container is Ubuntu 24.04 with git, Python, Node, ripgrep and the other usual tools. The root filesystem is read-only, it doesn't run as root, it has no extra privileges, and memory, CPU and process count are capped.
- By default it sees one folder on the computer: `~/AgentSpace/<name>`, which is `/workspace` inside. To give it more, run `msc share <folder>` on the computer. Shared folders are read-only unless you add `--write`. Your home folder, whole drives, and key folders like `~/.ssh` and `~/.aws` can't be shared.
- The browser's logins belong to the container, separate from the browser I use myself.
- The mode, the shared folders, network access and the GPU can only be set on that computer. Nobody in the space can change them.
- Roles decide what you can do, and the role is checked on every call.

Host mode doesn't have this isolation: with shell on, commands run directly on the computer as your user. Use it only on a dedicated machine, or when you fully trust everyone in the space.

My Windows box has the GPU on (`msc set gpu on`), so agent jobs in the container can use the graphics card.

## That's it

SSH is about one agent reaching one machine. I wanted all my agents to share all my machines. That's what Machine Space does: pair each machine once, then plug every agent into the same endpoint.

To try it, create a space on [Machine Space](https://machine.littlelittlecloud.com), run the install command from the page on each computer, and plug the space's MCP endpoint into the agent you use. Want to use it with someone else? Add them to the space.

To read more:

- [Host mode and container mode](/blog/en/machine-space-instances): which to pick, how to set them, and how to put several machines on one computer.
- [Remote desktop](/blog/en/machine-space-remote-desktop): how to watch, how to take over, and roughly how it works.
- [The first update post](/blog/en/machine-space-update): where msc, computer use and browser use came from.
- [Release notes](https://machine.littlelittlecloud.com/releases): what changed in each version.

> **One more thing:** Agent Space is a side project of mine. There's no SLA and no promise it stays up. Feedback is welcome: email me at [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com).

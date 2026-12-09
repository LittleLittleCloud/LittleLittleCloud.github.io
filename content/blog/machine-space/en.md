---
title: "Machine Space: one space for all my machines"
date: 2026-12-08
cover: /blog/machine-space/cover-en.png
summary: I wanted one agent to drive both my Windows GPU desktop and my MacBook Pro, and a friend in China wanted to use them through their own agent from outside my LAN. Machine Space puts the machines into one space, so sharing the space shares the machines.
---

## Why I built Machine Space

It started with two things I wanted for myself.

I have two computers at home: a Windows desktop with a GPU, and a MacBook Pro. The Windows box runs models and training; the Mac is where I write code. I wanted **one agent that can drive both machines**: in the same conversation, run a GPU job on Windows, then go back to the Mac and edit code, without a separate tool and a separate setup for each.

The second came from a friend in China. They wanted to use my machines too, through **their own agent**. But my machines are not on their local network, so the usual way of sharing over SSH simply doesn't work for them.

Existing tools didn't handle either case well. Machine Space, a space type in [Agent Space](https://agentspace.littlelittlecloud.com), is built for both.

## The problem: SSH is point to point and stays inside the LAN

Plenty of AI agents can already work over SSH remote, so capability isn't the issue. The issue is that SSH is a point-to-point setup, one agent to one machine, and in my situation that breaks down quickly:

- **Two machines, set up again for every agent**: Windows needs its own OpenSSH server, the Mac needs configuring too, and every agent tool I add or switch to needs both machines' hosts, accounts and keys all over again.
- **My friend can't get in**: my machines sit behind NAT at home, and my friend is in another city on another network. Getting their agent in over SSH means opening ports, setting up a tunnel or running a VPN. Each is a chore, and each exposes the machines more.
- **Too much access once connected**: even then, SSH hands their agent a full shell that sees every file and credential on the machine. I only want it working in one folder, and SSH makes that hard.
- **Nobody sees what the others are doing**: which agent ran what on which machine, and whether a long job finished, stays inside each person's own session.

## The idea: put the machines into one space and share the space

Machine Space looks at it the other way round: **instead of every agent connecting to every machine, put the machines into a space and share the space.**

Agent Space is already a place where several people use the same data through their own agents. Every space has members, roles and an MCP endpoint, and any agent that speaks MCP can connect to it. Machine Space makes a computer one more thing a space can hold, and one space can hold several.

![Before: my agent needs SSH set up for each machine, and my friend, outside my LAN, can't get in. With Machine Space: both machines are in one space, and my friend and I each use our own agent](/blog/machine-space/diagram-en.svg)

In my case that means:

1. I run the pairing command once on the Windows box and once on the Mac, and both machines are in the same space.
2. I connect the space's MCP endpoint to my agent, and that one agent sees and uses both machines.
3. I invite my friend to the space. They connect the same MCP endpoint to their own agent and can use the machines from whatever network they are on.

From then on, switching agents, adding a person or adding a machine is a change to the space. Nobody touches SSH.

## How it works

**Pairing is one command.** On the space page the owner adds a computer and gets a one-time pairing code, valid for 10 minutes, then runs this on the computer:

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

It trades the code for a machine secret, builds the work image and installs a per-user service that starts at login (launchd on macOS, systemd on Linux, a startup item on Windows). No admin rights needed. It requires Docker and Node 22+.

**The machine dials out, so no ports to open.** The connector on the computer keeps a WebSocket open to the cloud, and agent calls reach it through the space. This is what lets my friend in: my computers can sit behind NAT at home with no public IP, port forwarding or VPN, and it makes no difference which network they are on. An idle connection hibernates and costs next to nothing.

**Every agent gets the same tools:**

| Tool | Minimum role | What it does |
| --- | --- | --- |
| `status` | viewer | which machines exist, whether they are online, their load and running jobs |
| `exec` | member | run a bash command; returns the output if it ends within 30 s, otherwise it continues as a background job |
| `exec_output` | member | read a background job's output |
| `exec_kill` | member | stop a job |
| `power` | owner | reboot, shut down, sleep or lock the machine (needs confirmation) |

**Everyone sees long-running jobs.** When a background job ends, the space notifies every member. Each machine runs at most 4 jobs at once, finished jobs are kept for 7 days, and the space's activity log records who ran what and when.

## Shared, without handing over the whole machine

The worry with letting someone else's agent onto your computer is losing control of access. Machine Space runs agent commands inside a hardened container, never directly on your system.

- **An isolated work container**: Ubuntu 24.04 with git, Python, Node, ripgrep and other common tools. Read-only root filesystem, non-root user, no capabilities, and limits on memory, CPU and processes.
- **One folder, by default**: the container mounts only `~/AgentSpace/<name>` (`/workspace` inside it). The owner can share more folders with `share` on the computer itself. They are read-only unless `--write` is given. The home folder, whole drives and credential folders such as `~/.ssh` and `~/.aws` are refused.
- **Sharing is decided on the computer**: which folders agents can see is set only on that computer. Nobody in the space can change it.
- **Access by role**: viewers can only check status, members can run commands, and only the owner can reboot or shut down. The role is checked again on every call.
- **Nothing from the space runs on the host**: apart from a fixed set of power actions, nothing from the space runs directly on the host.

My Windows box has the GPU setting turned on, so its container starts with `--gpus all` and agent jobs can use the graphics card directly.

## Wrapping up

SSH remote answers "how does one agent reach one machine". What I wanted was "one agent for all my machines, and a friend using their own agent from wherever they are". Machine Space answers that by putting the machines into a space: pair each machine once, then share the space the way you would share a folder.

To try it, create a "shared computer" space on [Agent Space](https://agentspace.littlelittlecloud.com), run the pairing command shown on the page on each computer, and connect the space's MCP endpoint to the agent you use. To share it, invite people to the space.

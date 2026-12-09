---
title: "Machine Space: one space for all my machines"
date: 2026-12-08
cover: /blog/machine-space/cover-en.png
summary: I wanted one agent to work on both my Windows desktop and my MacBook Pro, and a friend in China wanted to use them through their own agent. So I built Machine Space. Put the machines in a space, and sharing the space shares the machines.
---

## Why I built this

I have two computers at home. A Windows desktop with a GPU that I use for running models, and a MacBook Pro I write code on.

What I wanted was simple: open one agent and use both machines. In the same conversation, have it kick off a GPU job on Windows, then come back to the Mac and edit some code. I didn't want a separate tool and a separate setup for each machine.

Then a friend in China asked if they could use my machines too, with their own agent. My machines are on my home network and they're in China, so the usual way of sharing over SSH just doesn't work for them.

I looked around, didn't find anything that handled both well, and ended up building Machine Space. It's a space type in [Agent Space](https://agentspace.littlelittlecloud.com).

## What's annoying about SSH

Plenty of AI agents can drive a remote machine over SSH now. But SSH is one agent to one machine, and for me that got old fast:

- Every agent needs setting up for both machines. Switch agent tools, or add one, and I'm typing in hosts, accounts and keys for both machines again.
- My friend can't get in. My computers sit behind NAT at home and my friend is on a different network. Getting them in over SSH means opening ports, a tunnel or a VPN. All a hassle, and all of them expose the machines more.
- It gives away too much. Even once they're in, SSH hands over a full shell that can see every file and key on the machine. I really only want their agent working in one folder.
- Nobody can see what's going on. Which agent ran what on which machine, and whether it finished, only shows up in each person's own chat.

## What I did: put the machines in a space

Agent Space is already built for a few people using the same data through their own agents. Each space has members, roles and an MCP endpoint, and any agent that speaks MCP can plug into it. Machine Space lets a space hold computers too, and one space can hold several.

So agents don't have to connect to each machine on their own anymore. Everyone connects to the same space.

![Before: my agent needs SSH set up for each machine, and my friend, outside my LAN, can't get in. With Machine Space: both machines are in one space, and my friend and I each use our own agent](/blog/machine-space/diagram-en.svg)

Here's how I use it:

1. I ran the pairing command once on the Windows box and once on the Mac. Both machines are now in the same space.
2. I plugged the space's MCP endpoint into my agent, and that one agent can see and use both machines.
3. I added my friend to the space. They plugged the same MCP endpoint into their own agent, and it works from wherever they are.

Switching agents, adding a person or adding a machine is now a few clicks in the space. No more SSH.

## How to set it up

**Pairing is one command.** Add a computer on the space page and you get a pairing code that works once, for 10 minutes. Then run this on that computer:

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

It swaps the code for a machine secret, builds the work image, and installs a service that starts when you log in (launchd on macOS, systemd on Linux, a startup item on Windows). No admin rights needed. You'll need Docker and Node 22 or newer.

**No ports to open.** The connector on the computer connects out to the cloud and keeps a WebSocket open, and agent requests come in through the space. So it's fine that my computers are behind NAT: no public IP, port forwarding or VPN, and my friend can use them from anywhere. When nobody's using it, the connection hibernates and costs next to nothing.

**Every agent gets the same tools:**

| Tool | Who can use it | What it does |
| --- | --- | --- |
| `status` | viewer and up | see which machines there are, whether they're online, how busy they are and what's running |
| `exec` | member and up | run a bash command. If it finishes within 30 seconds you get the output, otherwise it moves to the background |
| `exec_output` | member and up | read a background job's output |
| `exec_kill` | member and up | stop a job |
| `power` | owner | reboot, shut down, sleep or lock, after confirming |

**Everyone sees background jobs.** Long jobs move to the background, and when one finishes the space tells everyone. Each machine runs up to 4 jobs at a time, finished jobs stick around for 7 days, and the space's activity feed shows who ran what and when.

## What other people's agents can touch

When someone else's agent is on my computer, what I care about most is what it can reach. In Machine Space, agent commands run inside a locked-down container.

- The container is Ubuntu 24.04 with git, Python, Node, ripgrep and the other usual tools. The root filesystem is read-only, it doesn't run as root, it has no extra privileges, and memory, CPU and process count are capped.
- By default it sees one folder: `~/AgentSpace/<name>`, which is `/workspace` inside. To give it more, run `share` on the computer. Shared folders are read-only unless you add `--write`. Your home folder, whole drives, and key folders like `~/.ssh` and `~/.aws` can't be shared.
- Which folders are shared can only be set on that computer. Nobody in the space can change it.
- Roles decide what you can do: viewers can only check status, members can run commands, and only the owner can reboot or shut down. The role is checked on every call.
- Apart from those few power actions, nothing from the space runs directly on my computer.

My Windows box has the GPU option on, so its container starts with `--gpus all` and agent jobs can use the graphics card.

## That's it

SSH is about one agent reaching one machine. I wanted one agent for all my machines, and a friend who can use them with their own agent from anywhere. That's what Machine Space does: pair each machine once, then share the space like you'd share a folder.

To try it, create a "shared computer" space on [Agent Space](https://agentspace.littlelittlecloud.com), run the pairing command from the page on each computer, and plug the space's MCP endpoint into the agent you use. Want someone else to use it? Add them to the space.

> **A note before you sign up:** Agent Space is a side project I run on my own dime, and it's free to try for now. There's no SLA, no promise it stays up, and no promise your data won't get lost. If usage gets heavy, I may add limits, start charging, or turn some features off. Please try it and tell me what you think, but don't run production work on it or point big automated jobs at it. If you need more than casual use, [message me on X](https://x.com/bigmiao6).

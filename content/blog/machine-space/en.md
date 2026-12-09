---
title: "Machine Space: one computer, shared by many agents"
date: 2026-12-08
cover: /blog/machine-space/cover-en.png
summary: Many AI agents can already work over SSH remote, but each one has to be set up on its own. Machine Space puts a shared computer into a single space, so sharing the space is all it takes to reuse it.
---

## Agents have the skills; what they lack is a machine everyone can use

AI agents do more than chat now. Claude, ChatGPT and a long list of coding agents run commands, edit code and run tests, and many of them can drive another computer over SSH remote.

With that ability comes a new question. You have several agents, and the people in your family or team have their own. **How do they all share one machine?** Machine Space, a space type in [Agent Space](https://agentspace.littlelittlecloud.com), is my answer to that question.

## The problem: every agent needs its own SSH setup

SSH remote works well. The trouble is that it is a point-to-point setup: one agent, one machine. Every new agent and every new person multiplies the configuration.

- **The same setup, over and over**: Claude Desktop, Claude Code, ChatGPT, Cursor… each tool configures remotes differently, so one machine gets set up N times.
- **Every new person starts from scratch**: when a family member or a colleague wants their agent on the machine, you send the host, the account and a key again, and walk them through it again.
- **The network gets in the way**: machines at home or in the office usually sit behind NAT. Before an agent can reach them you open ports, set up a tunnel or run a VPN.
- **Too much access**: SSH hands over a full shell. An agent that has it can see every file and credential on the machine, and it is hard to give it only what it needs.
- **No shared record**: which agent ran what, when, and whether the job finished stays inside each person's own session. Nobody else sees it.

The result: one machine, split into N separate configurations that know nothing about each other.

## The idea: put the shared machine into one space

Machine Space looks at it the other way round: **instead of every agent connecting to the machine, put the machine into a space and share the space.**

Agent Space is already a place where several people use the same data through their own agents. Every space has members, roles and an MCP endpoint, and any agent that speaks MCP can connect to it. Machine Space makes a computer one more thing a space can hold.

![Before, every agent sets up SSH on its own; with Machine Space the machine is set up once and everyone who joins the space can use it](/blog/machine-space/diagram-en.svg)

Setup no longer grows with "agents × machines". The machine is set up once:

1. The owner pairs the computer once, on that computer.
2. To let someone use it, invite them to the space, or share the space.
3. Members connect the space's MCP endpoint to whichever agent they use, and can run commands on the machine.

Switching agents, adding a member or swapping in another computer is a change to the space. Nobody touches SSH.

## How it works

**Pairing is one command.** On the space page the owner adds a computer and gets a one-time pairing code, valid for 10 minutes, then runs this on the computer:

```bash
npx --yes github:LittleLittleCloud/agent-space pair <CODE> --server https://agentspace.littlelittlecloud.com
```

It trades the code for a machine secret, builds the work image and installs a per-user service that starts at login (launchd on macOS, systemd on Linux, a startup item on Windows). No admin rights needed. It requires Docker and Node 22+.

**The machine dials out, so no ports to open.** The connector on the computer keeps a WebSocket open to the cloud, and agent calls reach it through the space. A computer behind NAT at home works fine: no public IP, port forwarding or VPN. An idle connection hibernates and costs next to nothing.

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

Machines with a GPU can turn on the GPU setting, and the container starts with `--gpus all` to use the host's graphics card.

## Wrapping up

SSH remote answers "how does one agent reach one machine". Machine Space answers "how do a group of people and their agents share one machine". The answer is to put the machine into a space: pair it once, then share it the way you would share a folder.

To try it, create a "shared computer" space on [Agent Space](https://agentspace.littlelittlecloud.com), run the pairing command shown on the page on your computer, and connect the space's MCP endpoint to the agent you use.

---
title: "Machine Space: one space for all my machines"
date: 2026-12-08
cover: /blog/machine-space/cover-en.png
summary: "An overview of Machine Space: put all your computers in one space, and all your agents share them to run commands, see the screen and use a browser, while you watch on a remote desktop. The problem it solves, what it can do and how to set it up."
---

This is an overview of Machine Space: the problem it solves, what it can do, how to set it up, and what agents can touch. It describes the version as of December 24, 2026. The posts linked at the end go into each feature.

## The problem

I have two computers at home: a Windows desktop with a GPU, and a MacBook Pro I write code on. I use several agents, Claude, ChatGPT and Muse, and I want all of them to be able to use both machines.

Most mainstream agents support computer use and browser use now, and some can even work on another machine remotely. The problem is that **none of that setup carries over from one agent to another**: a machine I've set up for Claude is no use to ChatGPT or Muse.

Each one needs its own program installed, signed in and given permissions on every machine, and the result only works for that vendor's agent. Three agents and two machines means doing much the same thing six times. Switch agents or add a machine, and it starts over.

What I wanted: **set up each machine once, and any agent that supports MCP can use it, computer use and browser use included.** So I built Machine Space. It's built on [Agent Space](https://agentspace.littlelittlecloud.com) and lives at [machine.littlelittlecloud.com](https://machine.littlelittlecloud.com).

## What I did: put the machines in a space

Agent Space is already built for a few people using the same data through their own agents. Each space has members, roles and an MCP endpoint, and any agent that speaks MCP can plug into it. Machine Space lets a space hold computers too, and one space can hold several.

So agents don't have to connect to each machine on their own anymore. Everyone connects to the same space.

![Before: Claude, ChatGPT and Muse each need setting up for both machines, six setups in all. With Machine Space: each machine is set up once in one space, and every agent connects to it and shares them](/blog/machine-space/diagram-en.svg)

Here's how I use it:

1. I ran the pairing command once on the Windows box and once on the Mac. Both machines are now in the same space.
2. I plugged the space's MCP endpoint into my agent, and that one agent can see and use both machines.
3. When I switch agents or add another one, I plug in the same MCP endpoint. Nothing changes on the machines, and it works from any network.

## What it can do now

- **Run commands.** An agent can run commands on any of the machines. Long ones move to the background and the space tells everyone when they finish. Jobs can use the GPU.
- **Computer use and browser use.** Agents can handle apps that only have a graphical interface, and work that means clicking around a website.
- **Two modes.** In container mode (the default), commands, the desktop and the browser all live in a Docker container on the computer, and the agent can't touch the computer itself. In host mode the agent works directly on the computer, with your real screen and browser logins and no Docker; commands, screen and browser start off and are each turned on at the computer. See [host mode and container mode](/blog/en/machine-space-instances).
- **Remote desktop.** Watch the agent work live in your browser or on your phone, and take over the mouse and keyboard when you need to. There's a section on it below.
- **Several machines on one computer.** One computer can hold one host and any number of containers at once. Each is a separate machine and can join a different space, so you could use one container for work and another for your own projects.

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

## Remote desktop

In container mode, each machine's container has a desktop, and that's where agents do their computer use and browser use. The remote desktop shows you that same screen in your browser. There's no extra software to install and nothing to turn on at the computer.

![Chrome on the remote desktop, where the agent opened the Machine Space release notes](/blog/machine-space-remote-desktop/desktop.png)

**Watch the agent work.** Click "Open remote desktop" on the machine's card in the space. Every member can watch. Whether it's Claude, ChatGPT or Muse at work, it's the same desktop.

**Step in when it's stuck.** When the agent reaches something a person has to do, like a login or a captcha, it can give you the remote desktop link and notify the space's members. An owner or admin opens the link and:

1. Clicks "Take over" to get the mouse and keyboard. Until they're handed back, the agent's computer use can only take screenshots, not click or type.
2. Signs in, or solves the captcha.
3. Clicks "Hand back", and the agent carries on.

The login stays in the container, so the agent usually won't need you the next time it opens that site.

**Other things it does.** While you've taken over, you can copy and paste text both ways. You can also turn on sound or go full screen. On a phone, tap to click, tap with two fingers to right-click, swipe with two fingers to scroll, and use the Keyboard button to type.

The remote desktop doesn't open any ports on the computer either. Who opened it and who took over goes into the space's activity feed. Host mode doesn't have a remote desktop yet. The [remote desktop post](/blog/en/machine-space-remote-desktop) covers how it works.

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

Set up each machine once, plug any agent that supports MCP into the same endpoint, and it can run commands, see the screen and use the browser. That's what Machine Space does.

To try it, create a space on [Machine Space](https://machine.littlelittlecloud.com), run the install command from the page on each computer, and plug the space's MCP endpoint into the agent you use. Want to use it with someone else? Add them to the space.

To read more:

- [Host mode and container mode](/blog/en/machine-space-instances): which to pick, how to set them, and how to put several machines on one computer.
- [Remote desktop](/blog/en/machine-space-remote-desktop): how to watch, how to take over, and roughly how it works.
- [The first update post](/blog/en/machine-space-update): where msc, computer use and browser use came from.
- [Release notes](https://machine.littlelittlecloud.com/releases): what changed in each version.

> **One more thing:** Agent Space is a side project of mine. There's no SLA and no promise it stays up. Feedback is welcome: email me at [xiaoyun@littlelittlecloud.com](mailto:xiaoyun@littlelittlecloud.com).

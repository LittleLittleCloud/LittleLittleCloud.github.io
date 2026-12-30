---
title: "How to let an AI agent use your computer remotely: three approaches compared"
date: 2026-12-30
summary: Claude and Codex can now drive a screen and a browser. Here are three ways to let an agent use a computer you are not sitting at, from built-in remote features to Tailscale and remote MCP, and how to choose.
---

In 2026, having an AI agent operate a computer is no longer new: Claude and Codex can both read the screen, move the mouse and drive a browser. In real use, though, you quickly hit one question: **where is the agent, where is the computer, and where are you?**

A few common situations:

- You're out, and you want the Mac at home to run the test suite and send you the results.
- You only have your phone, and you want Claude to check an admin page that only opens on your office network.
- You have an idle desktop or Mac mini at home, and you want it to be the agent's workstation for several people in your family or team.
- You want to let the agent experiment freely, without it touching the private files on that computer.

There are roughly three ways to let an agent use a computer remotely: use the remote features built into your AI tool, build a private network and use SSH or remote desktop, or connect the computer to agents over remote MCP. Below I go through each, then compare them side by side.

## Option 1: The remote features built into AI tools

Claude and Codex both come with "use the computer" and "use the browser" features, and both can be steered from your phone. What they share: **the agent runs in the desktop app on that computer**, and your phone is only a remote control.

### Claude

- **Computer use**: in the Claude desktop app, Cowork and Claude Code can look at the screen, click and type. [It works on macOS and Windows](https://support.claude.com/en/articles/14128542-use-computer-use) and needs a Pro, Max or Ultra plan. Claude tries a connector first, then the browser, and only falls back to driving the screen directly.
- **Browser**: the Claude in Chrome extension lets Claude act in your own Chrome, with the sign-ins you already have.
- **From your phone**: once the Claude mobile app is paired with the desktop app (Dispatch), you can hand off a task on your phone and let the Mac or PC do it. For coding, Claude Code's [Remote Control](https://code.claude.com/docs/en/remote-control) connects a session running on your machine to your phone or the web, while code and files stay on that machine.

### Codex

- **Background computer use**: since April 2026, [the Codex desktop app can operate apps on your Mac with its own cursor](https://openai.com/index/codex-for-almost-everything/), in the background, without taking over your mouse. It launched on macOS only.
- **Browser**: Codex has a built-in browser, and through the ChatGPT browser extension it can also act in your own Chrome, Edge and other browsers.
- **Cloud computer**: since late November 2026, Codex Cloud can also [use a browser and a desktop](https://www.neowin.net/news/openais-codex-cloud-can-now-use-a-browser-and-desktop-to-build-and-test-apps/) on OpenAI's cloud machines. That's OpenAI's computer, though, not yours.

### Pros

- **Almost no setup**: install the desktop app, flip a switch, and it works. The experience is the smoothest of the three.
- **Everything on your machine is available**: sign-ins, local files, your internal network. The agent sees what you see.

### Limits

- **One computer, one person**: the agent is "your Claude" or "your Codex", on your account and your screen. Your family's or colleagues' agents can't use the same computer.
- **Tied to one tool**: Claude's features only work for Claude, and Codex's only for Codex. A computer you set up for Claude can't be used from ChatGPT.
- **The computer must be awake and the app open**: once the computer sleeps or the desktop app closes, remote tasks stop.
- **Broad permissions**: computer use drives your real desktop. Anthropic explicitly advises against using it with apps that hold sensitive data such as health or financial records.
- **Uneven platform support**: Claude's computer use is available on macOS and Windows only; Codex's computer use launched on macOS only.

## Option 2: Build a network, then use SSH or remote desktop

This is the approach developers know best: use a tool like [Tailscale](https://tailscale.com) to put your phone, laptop and home computer on one private network, SSH into that computer, and run Claude Code or Codex CLI there. When you need to see the screen, open a remote desktop.

Tailscale is built on WireGuard. Each device gets a stable private address, with no ports to open on your router and no dynamic DNS to configure. The personal plan is free for up to 6 users. A common combo is Tailscale + SSH + tmux: start a long task at home, detach the tmux session, and reattach from an SSH client on your phone to check progress. Some desktop apps can now also run an agent on a remote host over SSH, which works directly once you're on the network.

### Pros

- **Fully under your control**: code, keys and data never pass through a third-party server, and traffic is encrypted point to point.
- **Most flexible**: any agent that runs in a terminal works, and you can reach other devices at home too, like a NAS or a dev server.
- **Mature ecosystem**: plenty of docs and tutorials, so problems are easy to search.

### Limits

- **For people comfortable in a terminal**: SSH keys, tmux and start-on-boot are all yours to set up. For family or colleagues who don't code, the bar is high.
- **Claude and ChatGPT on the web and on phones can't use it**: they don't speak SSH. Only an agent running on your own machine can get into this network.
- **No isolation by default**: the agent gets a full shell and can see all your files. Isolation means setting up a dedicated user or a container yourself.
- **Hard to manage for several people**: network ACLs decide who can reach which machine, not what they can do once connected, and there's no built-in record of whose agent ran which command.

## Option 3: Connect the computer to agents over remote MCP

MCP (Model Context Protocol) is the tool protocol that mainstream agents like Claude, ChatGPT and Codex all support. The idea: install a small program on the computer that turns it into a remote MCP connector. Any agent that supports MCP can add that connector and then run commands, drive a browser or use the screen on that computer.

Unlike a local MCP server (such as Desktop Commander), remote MCP doesn't need the agent and the computer in the same place: Claude and ChatGPT on the web and on your phone can use it too. Below I use [Machine Space](https://machine.littlelittlecloud.com) as an example of how this kind of setup works.

### How it works

1. **Pair the computer**: run one install command on a Mac, Linux or Windows machine. It installs the `msc` connector and shows a pairing code. Sign in on the website, add a computer and enter the code.
2. **Connect your agent**: add the space's MCP URL as a custom connector in Claude or ChatGPT. Claude Code users can install the plugin instead.
3. **Just ask**: tell Claude on your phone "run the tests on the study desktop", and it runs them on that computer. Long jobs move to the background and notify you when they finish.

### Where the safety boundaries are

- **Runs in a container by default**: commands run in a hardened Docker container that only sees the folders you share (read-only by default). Network and GPU can each be switched on or off.
- **Permissions can only be turned on at the computer itself**: direct access to the screen, the browser or a host shell is off by default. Only the person sitting at that computer can turn it on; neither the website nor an agent can.
- **The container has its own desktop**: in container mode, the agent's computer use and browser act on a separate screen inside the container, not your real desktop. When a step needs a person, like signing in or solving a verification code, you can take over the keyboard and mouse from a remote desktop link and hand control back to the agent when you're done.

### Several people on one computer

You can invite family or colleagues into the same space as owner, admin, member or viewer. Each person uses their own agent (one on Claude, another on ChatGPT is fine), and the activity log shows whose agent ran what.

### Pros

- **Works with any agent**: any client that supports remote MCP, including Claude and ChatGPT on your phone.
- **Isolated by default**: let the agent experiment without setting up containers or dedicated users yourself.
- **Designed for sharing**: roles, an activity log and human takeover come built in.
- **Your screen stays yours**: the agent works on the container's desktop while you keep using your computer.

### Limits

- **One more third-party service**: commands are relayed through the platform to your computer, rather than going point to point like Tailscale.
- **Container mode needs Docker**: without Docker you're limited to host mode, which gives up container isolation.
- **The computer still has to be online**: when it's off or asleep it shows as offline, and agents can't use it until it's back.
- **The free plan has limits**: up to 5 computers and 2,000 commands a month; remote desktop needs the paid plan.

## Comparison

The core difference is where the agent runs: in option 1 the agent lives on that computer, in option 2 your own agent joins the network, and in option 3 an agent anywhere calls the computer over MCP.

| | Built into AI tools | Tailscale + SSH | Remote MCP (e.g. Machine Space) |
| --- | --- | --- | --- |
| Setup | Low: install the desktop app, flip a switch | High: network, SSH keys and tmux are all yours to configure | Medium: one install command plus a pairing code; container mode needs Docker |
| Which agents | Only the vendor's own (Claude or Codex) | Agents that run in a terminal | Any agent with remote MCP, including Claude and ChatGPT on phones |
| From your phone | Yes (Dispatch, Remote Control) | Through an SSH client | Yes, just ask Claude or ChatGPT on your phone |
| Isolation | None: drives your real desktop | None by default; set up a dedicated user or container | Container by default; only shared folders are visible |
| Screen and browser | Yes, your real desktop and sign-ins | Through remote desktop software | Yes, on the container's desktop by default; take over and hand back |
| Shared use | No | Network level only | Yes, with roles and an activity log |
| Data path | Through the AI vendor | Point to point, no third party | Through the AI vendor and the platform's relay |
| Platforms | Claude: macOS, Windows; Codex: macOS at launch | Almost everything | macOS, Linux, Windows |
| Cost | Included in your AI subscription | Tailscale personal plan is free | Free plan available; remote desktop needs the paid plan |
| When the computer is offline | Tasks stop | Can't connect | Shows offline; reconnects on its own when it's back |

## Which one to choose

No single option fits everyone. Go by your situation:

- **One person, one computer, one AI tool**: use what Claude or Codex has built in. It needs the least setup and uses your machine's sign-ins. Keep it away from sensitive data.
- **A developer who mostly works in the terminal**: Tailscale + SSH + tmux is the most flexible and keeps data most in your hands. If the agent will run unattended for long stretches, give it its own user or VM.
- **You want to use your home computer from Claude or ChatGPT on your phone**: choose remote MCP. The first two options both need your agent running on your own machine; this one doesn't.
- **Several people in a family or team share one computer**: choose remote MCP. With the other two, roles and activity logs are something you'd build yourself.
- **You want the agent to experiment without handing over the whole computer**: choose an option with container isolation, or build the container yourself on top of Tailscale.

You can also mix them: use Claude's computer use when you're at your desk, use remote MCP so your family's agents can use the same computer while you're out, and reach the other devices on your network through Tailscale.

## References

- [Use computer use – Claude Help Center](https://support.claude.com/en/articles/14128542-use-computer-use)
- [Remote Control – Claude Code docs](https://code.claude.com/docs/en/remote-control)
- [Codex for (almost) everything – OpenAI](https://openai.com/index/codex-for-almost-everything/)
- [Codex Cloud can now use a browser and desktop – Neowin](https://www.neowin.net/news/openais-codex-cloud-can-now-use-a-browser-and-desktop-to-build-and-test-apps/)
- [Tailscale](https://tailscale.com)
- [Setting Up a Remote Box for Agentic Coding – OpenReplay](https://blog.openreplay.com/remote-box-agentic-coding-setup/)
- [Machine Space](https://machine.littlelittlecloud.com)

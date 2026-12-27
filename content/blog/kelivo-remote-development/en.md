---
title: How to use Kelivo and Machine Space to develop on a remote machine
date: 2026-12-27
summary: Connect Kelivo to Machine Space, and the model can read code, change it and run tests on your computer or server. Three steps.
---

Connect [Kelivo](https://github.com/Chevey339/kelivo), an open-source AI client for iOS and Android, to [Machine Space](https://machine.littlelittlecloud.com). The model can then read code, change it and run tests on your computer or server. No open ports, no VPN.

## Setup

**1. Pair the machine.** Create a space in [Machine Space](https://machine.littlelittlecloud.com), add a computer and run the command it gives you on the machine. Needs Docker by default.

**2. Share the project.**

```bash
msc share ~/repos/my-site --write   # /shares/my-site in the container; read-only without --write
```

**3. Connect Kelivo.** Tap **Add MCP**, set Transport to HTTP and enter this Server URL:

```text
https://machine.littlelittlecloud.com/mcp
```

Save, tap **Sign in with OAuth** and choose the space. Turn the server on for your assistant and pick a model that can call tools.

## Example prompt

```text
In /shares/my-site, fix the failing tests on a new branch, run the full suite and show me the diff.
```

## Notes

- Long commands keep running with the phone locked.
- `~/.ssh` and your Git sign-in are not in the container. Push from the machine.
- The container runs Linux. On macOS or Windows, reinstall dependencies inside it if needed. Xcode and other native tools need [host mode](/blog/en/machine-space-instances), which has no isolation.
- To confirm each command, set the tools to **Require approval** in Kelivo.
- The machine must be on and awake.

Install commands: [use case page](https://machine.littlelittlecloud.com/use-cases/kelivo). Changes: [release notes](https://machine.littlelittlecloud.com/releases).

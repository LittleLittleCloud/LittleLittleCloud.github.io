---
title: "Machine Space: host mode and container mode"
date: 2026-12-23
summary: Each machine has two modes. Container mode works in a container on the computer; host mode works directly on the computer. One computer can have a host and several containers at once.
---

Each machine in Machine Space has one of two modes.

**Container mode (default)**: the agent works in a Docker container on the computer and can't touch the computer itself. Commands, the desktop, the browser and the remote desktop are all available, with nothing to turn on.

```bash
msc set mode container
msc set network on|off   # whether the container can reach the internet
msc set gpu on|off       # whether the container can use the GPU
```

**Host mode**: the agent works directly on the computer, with your real screen and your browser's logins. Everything starts off, can only be turned on at the computer, and can be turned on for a while.

```bash
msc set mode host
msc set shell on              # run commands
msc set computer on           # mouse, keyboard and screenshots
msc set browser on --for 30   # the browser, off again after 30 minutes
```

**Several instances**: one computer can have a host instance and several container instances at the same time. Each is a separate machine in a space and can join a different space. Containers split the computer's memory and CPUs by default and can't see each other's files.

```bash
msc pair --container --name sandbox-2   # add another container
msc pair --host                         # make the computer itself a machine too
msc instances                           # list every instance
msc set network off -i sandbox-2        # change one instance's settings
```

Container mode suits most people. Use host mode when the agent needs your own logins, or when the computer is a VM set aside for the agent.

Everything that changed is in the [release notes](https://machine.littlelittlecloud.com/releases).

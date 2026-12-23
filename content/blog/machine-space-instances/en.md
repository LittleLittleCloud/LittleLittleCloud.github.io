---
title: "Machine Space: one computer, several machines"
date: 2026-12-23
summary: msc's settings are now two modes. In container mode, commands, the desktop and the browser are always there; in host mode, each one is turned on at the computer. And one computer can now be a host plus several containers, each a separate machine in a space.
---

[Last time](/blog/en/machine-space-remote-desktop) I wrote about the remote desktop. Over the days since, msc went from 0.24 to 0.27, mostly for two things: simpler settings, and one computer working as several machines.

## Two modes

The old settings stacked on top of each other: commands could run in a container while `computer` used the computer's real desktop, and `browser` might be the container's Chrome or your own ego lite. With a few switches combined, you had to stop and think about where the agent was actually working.

Now each machine has exactly one mode. First you decide where, then what it may do:

| | Container mode (default) | Host mode |
|---|---|---|
| Where work happens | A Docker container on the computer | Directly on this computer |
| Commands | Always | `msc set shell on` |
| Mouse, keyboard, screenshots | Always, on the container's desktop | `msc set computer on`, on your real screen |
| Browser | Always, the container's Chrome | `msc set browser on`, ego lite with your logins |
| Other switches | `msc set network`, `msc set gpu` | Any of them can take `--for 30` to turn on for a while |

Neither mode falls back to the other. In container mode the agent only touches the container, so there's nothing to switch. In host mode everything touches your real computer, so it all starts off and can only be turned on at the computer.

Having the desktop always there in container mode costs a slightly bigger image, about 1.4 GB now. Chrome isn't in the image: it downloads the first time the agent uses the browser, and every container on that computer shares the one copy. The desktop also starts only when it's first needed, so it uses no memory until then.

## One computer, several machines

A computer can now run up to one host instance and any number of container instances at the same time. Each one is paired on its own, so in a space it's a separate machine, and it can join a different space.

```bash
msc pair --container --name sandbox-2   # add another container, then enter the code in the space
msc pair --host                         # make the computer itself a machine too
msc instances                           # list this computer's instances
```

A common setup is one computer as two machines: a container that runs commands and writes code, and a host instance with only `browser` on, which lends the agent your logins without letting it run anything on your computer.

Some details:

- **One background service.** msc still installs a single service, which runs a child process per instance, so a problem in one doesn't affect the others. One `msc update` upgrades them all.
- **Resources are split.** Containers split the memory and CPUs Docker has by default, so one can't starve another. The GPU goes to one container at a time; sharing it takes `msc set gpu shared` on every container that uses it.
- **They can't see each other.** Each container has its own data volume, shared folder and job list.
- **Same computer.** Within a space, the card marks which machines are on the same computer, and agents see it in `status`. The marker is per space and doesn't match across spaces, so another space can't tell this computer is also in yours.
- **The host instance can see everything.** With its shell on, the host instance can get into any container on the computer. So when other instances exist, msc asks you first before pairing a host instance or turning its shell on.
- **Power only acts on itself.** A container instance's `power reboot` restarts only its own container, and shutdown stops only its own container. Only the host instance can restart the whole computer.

## Upgrading

Just run `msc update`. The existing pairing moves into `~/.agent-space/instances/default` on its own, and the container is recreated once under the same name. A computer that had shell on becomes host mode, with its switches kept.

Not done yet: after you add a container, one that's already running keeps its old, larger share until it restarts ([#175](https://github.com/LittleLittleCloud/agent-space/issues/175)); for now, run `msc restart` once. Several instances on Windows haven't been tried on a real machine yet either.

What changed in each version is in the [release notes](https://machine.littlelittlecloud.com/releases).

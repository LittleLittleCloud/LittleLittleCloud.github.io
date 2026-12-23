---
title: "Machine Space: host mode and container mode"
date: 2026-12-23
summary: "msc 0.24–0.27: each machine has one mode, container or host, and one computer can be a host plus several containers."
---

What changed in msc 0.24–0.27. To upgrade: `msc update`.

## Two modes

- **Container mode (default)**: work happens in a Docker container on the computer. Commands, the desktop (`computer`), the browser (`browser`) and the remote desktop are always there; the only switches are `msc set network` and `msc set gpu`.
- **Host mode**: work happens directly on the computer. Turn things on one by one with `msc set shell|computer|browser on`. All start off, can only be turned on at the computer, and take `--for 30` to turn on for a while.
- Switch with `msc set mode container|host`. Neither mode falls back to the other.
- Chrome downloads the first time the browser is used, one copy shared by the containers on a computer; the desktop starts the first time it's needed.

## One computer, several machines

- A computer can have up to one host instance and several container instances at once. Each is a separate machine in a space and can join a different space.
- `msc pair --container [--name NAME]`, `msc pair --host`, `msc instances`, `msc remove`, `msc rename`; commands for one instance take `-i NAME`.
- One background service runs every instance; one `msc update` upgrades them all.
- Containers split Docker's memory and CPUs by default. The GPU goes to one container at a time; to share it, set `msc set gpu shared` on each.
- Containers can't see each other. A host instance with its shell on can see every container, so when other instances exist, pairing a host or turning its shell on asks first.
- Within a space, the card and `status` mark machines on the same computer; the marker doesn't match across spaces.
- A container instance's `power` restarts or stops only its own container; only a host instance can restart the whole computer.

## Upgrade notes

- The existing pairing moves into `~/.agent-space/instances/default` on its own, and the container is recreated once. A computer that had shell on becomes host mode, with its switches kept.
- Known issue: after you add a container, one that's already running uses the new split only after a restart; for now run `msc restart` ([#175](https://github.com/LittleLittleCloud/agent-space/issues/175)). Several instances on Windows haven't been tried on a real machine yet.

Full details are in the [release notes](https://machine.littlelittlecloud.com/releases).

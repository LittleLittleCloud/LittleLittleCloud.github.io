---
title: "Machine Space: code on your own computer from your phone"
date: 2026-12-27
summary: "Say what to change in an AI app on your phone, and the commands run on your computer at home. How to set it up and use it, with Kelivo as the example."
---

Say you're out to dinner when a friend writes that the menu on your site won't open on a phone. The project is on the computer at home, and all you have is your phone.

That computer is already in [Machine Space](https://machine.littlelittlecloud.com), so you open an AI app on your phone and ask:

> **You:** The menu on my site won't open on phones. The code is in /shares/my-site. Find out why.
>
> **Agent:** On narrow screens the page header covers the menu button, so taps never reach it. I can fix that in the header's stylesheet.
>
> **You:** Do it on a new branch, run the tests and show me the diff.
>
> **Agent:** Fixed and committed on fix-mobile-menu. The tests pass. Here is the diff: …

Reading the code, changing it and running the tests all happen on the computer at home, with no ports to open and no VPN to set up. Back home, you look the branch over and push it.

## Set it up

Any AI app on your phone that supports remote MCP servers with OAuth will do. This post uses [Kelivo](https://github.com/Chevey339/kelivo), which is open source, runs on iOS and Android and works with your own model API keys.

**1. Pair the computer.** Create a space in [Machine Space](https://machine.littlelittlecloud.com), add a computer and run the command from the page on it. The default container mode needs Docker.

**2. Share your project folder.** The agent sees only the folders you share:

```bash
msc share ~/repos/my-site --write   # /shares/my-site in the container
```

**3. Connect Kelivo.** Tap **Add MCP**, set Transport to HTTP and enter this Server URL:

```text
https://machine.littlelittlecloud.com/mcp
```

Save, tap **Sign in with OAuth**, sign in and choose the space, then turn the server on for your assistant. Leave the OAuth settings on automatic. Pick a model that can call tools.

## Good to know

- Long commands keep running when you lock your phone. Ask for the result later.
- The keys in your `~/.ssh` and your Git sign-in stay out of the container, which is why the push happens at the computer.
- The container runs Linux, so on a Mac or Windows computer dependencies may need installing again inside it. Tools like Xcode need [host mode](/blog/en/machine-space-instances), which has no isolation.
- Set the tools to **Require approval** in Kelivo.
- The computer has to be on and awake.

The setup commands are on the [use case page](https://machine.littlelittlecloud.com/use-cases/phone); changes in each version are in the [release notes](https://machine.littlelittlecloud.com/releases).

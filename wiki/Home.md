<p align="center"><img src="images/woggle-banner.png" alt="Woggle"></p>

<p align="center"><img alt="platform: Linux | Windows" src="https://img.shields.io/badge/platform-Linux%20%7C%20Windows-1d1756?style=flat-square"> <img alt="network: ScoutLink" src="https://img.shields.io/badge/network-ScoutLink-e2007a?style=flat-square"> <img alt="based on: Halloy 2026.10" src="https://img.shields.io/badge/based%20on-Halloy%202026.10-bed600?style=flat-square"> <img alt="license: GPL-3.0" src="https://img.shields.io/badge/license-GPL--3.0-ecac00?style=flat-square"></p>

> [!NOTE]
> Wiki + Documentation was heavily assisted by AI, as I could not be bothered to write tons of documentation on it. If you wish to edit this, feel free to. If you find issues, [open an issue](https://github.com/WoggleSL/woggle/issues) or fix the page directly.

A moderation IRC client for ScoutLink chanops, for Linux and Windows.

Woggle is a fork of [Halloy](https://github.com/squidowl/halloy) 2026.10, the open-source IRC client by the Halloy maintainers and contributors. It is built with Rust and the [iced](https://github.com/iced-rs/iced/) GUI library, and is licensed under GPL-3.0 like Halloy. It is not an official Halloy release and is not affiliated with the Halloy project.

## What Woggle adds

- A ScoutLink right-click panel to warn, kick or ban with a chosen time
- Quick chat with ready-made messages in categories
- Flags: messages matching word lists (no/da/sv/en) are marked for moderators
- PM autoreply and nick list groups (IRCop, Ops, Voice, Users)
- ntfy notifications, channel mode window, chat logs and update window

See [functionalities](https://github.com/WoggleSL/woggle/blob/main/functionalities.md) and [windows and menus](https://github.com/WoggleSL/woggle/blob/main/guis.md) for the full list.

## From Halloy

The IRC core, the pane layout, themes and the configuration format all come from Halloy, including its IRCv3 support. The configuration pages on this site are Halloy's reference and still apply. See [Installation](Installation) to get Woggle and [Configuration](Configuration) for the config file.

## Source

[github.com/WoggleSL/woggle](https://github.com/WoggleSL/woggle)

## Start here

| | |
| --- | --- |
| **[Installation](Installation)**<br>Get Woggle on Linux or Windows | **[Getting Started](Getting-Started)**<br>First connection and the ScoutLink panel |
| **[Features](Features)**<br>Everything Woggle adds to Halloy | **[Windows and Menus](Windows-and-Menus)**<br>Every window, with screenshots |
| **[Keybinds](Keybinds)**<br>Keyboard shortcuts | **[Flag Lists](Flag-Lists)**<br>How flagged messages work and how to add words |
| **[Configuration](Configuration)**<br>The config file, section by section | **[Stats](Stats)**<br>How much Woggle adds to Halloy, updated on every push |

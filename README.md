<div align="center">
  <img src="data/fedy.svg" width="96" alt="">
  <h1>Fedy</h1>
  <p>Install the codecs, drivers and applications Fedora does not ship, with a few clicks.</p>

  <a href="https://github.com/rpmfusion-infra/fedy/releases/latest"><img src="https://img.shields.io/github/v/release/rpmfusion-infra/fedy" alt="Latest release"></a>
  <a href="https://github.com/rpmfusion-infra/fedy/actions/workflows/ci.yml"><img src="https://github.com/rpmfusion-infra/fedy/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://copr.fedorainfracloud.org/coprs/kwizart/fedy/package/fedy/"><img src="https://copr.fedorainfracloud.org/coprs/kwizart/fedy/package/fedy/status_image/last_build.png" alt="COPR build status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-green" alt="License: GPL 3"></a>

  <p>
    <a href="#installation">Installation</a> ·
    <a href="#usage">Usage</a> ·
    <a href="#writing-a-plugin">Writing a plugin</a> ·
    <a href="#contributing">Contributing</a>
  </p>

  <img src="fedy-screenshot-0.png" width="820" alt="The Fedy window with the categories grouped in a sidebar and a list of applications">

  <p>
    <img src="fedy-screenshot-installed.png" width="410" alt="The Installed view with the installed programs grouped by category">
    <img src="fedy-screenshot-search.png" width="410" alt="Search results for proton across several categories">
  </p>
  <p>
    <img src="fedy-screenshot-import.png" width="410" alt="The review of an imported list with programs to install and already installed ones">
    <img src="fedy-screenshot-preferences.png" width="410" alt="The preferences with style, language and automatic backup">
  </p>
  <p>
    <img src="fedy-screenshot-dark.png" width="410" alt="The list of browsers in the dark style">
    <img src="fedy-screenshot-mobile.png" width="230" alt="The narrow Fedy window, as on phones, with icon buttons">
  </p>
</div>

## Features

- One list of software, each entry with a button to install or remove it.
- Search by name and description, keyboard shortcuts for the whole window.
- An Installed view shows the installed programs of all categories.
- Asks before a plugin runs a command that looks destructive.
- Steps that need root ask for your password through polkit.
- Your own plugins work next to the included ones.
- Export the installed programs to a file and install them again after a reinstall, or keep that file up to date automatically.

| Category | For example |
|----------|-------------|
| AI | Claude, ChatGPT, OpenCode and other assistants |
| Browsers | Brave, LibreWolf, Tor Browser, Vivaldi |
| Command Line | Nushell, Yazi, Neomutt and cloud tools |
| Communication | Element, Slack, Telegram, Zoom |
| Development Tools, IDEs and Editors | editors, IDEs, SDKs and toolchains |
| Drivers | printers, Wi-Fi and other hardware |
| Security, Remote Access, File Sharing | password managers, VPN, remote desktop and sync |
| Multimedia, Office, Games, Terminals | and more applications |
| Themes, Tweaks, Utilities | GTK and icon themes, system settings, codecs and fonts |

## Installation

Fedy runs on Fedora 43 and newer and on Enterprise Linux 9 and 10. It needs GTK4 and libadwaita 1.4 or newer.

> [!WARNING]
> **Enterprise Linux 8 is no longer supported** (RHEL, AlmaLinux, Rocky Linux). It has neither GTK4 nor libadwaita. 5.9.0 is the last release for it.

On Fedora:

```sh
# RPM Fusion
sudo dnf install https://download1.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm https://download1.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm

# Fedy COPR
sudo dnf copr enable kwizart/fedy

sudo dnf install fedy
```

On Enterprise Linux 9 and 10:

```sh
# EPEL and RPM Fusion
sudo dnf install https://dl.fedoraproject.org/pub/epel/epel-release-latest-$(rpm -E %rhel).noarch.rpm
sudo crb enable  # Azure CLI needs packages from CRB
sudo dnf install https://download1.rpmfusion.org/free/el/rpmfusion-free-release-$(rpm -E %rhel).noarch.rpm https://download1.rpmfusion.org/nonfree/el/rpmfusion-nonfree-release-$(rpm -E %rhel).noarch.rpm

# Fedy COPR
sudo dnf copr enable kwizart/fedy

sudo dnf install fedy
```

This page is the only source of installation instructions. Do not follow others.

## Usage

Start Fedy from the application overview, or run `fedy gui` in a terminal. Start typing to search; `Ctrl+?` lists the keyboard shortcuts.

### In a terminal

```sh
fedy search editor                 # find programs
fedy install vscodium bruno        # install, ask for the password through polkit
fedy export programs.json          # save what is installed
fedy import programs.json          # on a new system: choose and install
fedy backup ~/Sync/programs.json   # keep such a file up to date
fedy help                          # all commands
```

## Third party software

Many plugins add a third party repository, such as a vendor repository or a COPR, or download from the vendor. RPM Fusion does not build or review that software. Check its license and source before you install it.

## Writing a plugin

A plugin is a directory ending in `.plugin` with a `metadata.json`, its scripts and an icon. Fedy reads plugins from its own `plugins/` directory and from `~/.local/share/fedy/plugins/`.

```json
{
	"icon": "example",
	"label": "Example",
	"description": "What the software does",
	"license": "MIT",
	"category": "Apps",
	"scripts": {
		"exec": { "label": "Install", "command": "run-as-root -s install.sh" },
		"undo": { "label": "Remove", "command": "run-as-root -s remove.sh" },
		"status": { "command": "rpm --quiet --query example" }
	}
}
```

- `status` exits with 0 when the software is installed.
- `arch` is optional, for example `["x86_64"]`. Without it the plugin is offered on every processor.
- `distro` is optional: a list of `fedora`, `el9` and `el10`. Without it the plugin is offered on all of them.
- Commands run without a shell, so pipes and `&&` belong in a script.
- `run-as-root` runs a command, or with `-s` a script, as root.

The directories under [`plugins/`](plugins/) are working examples.

## Translating

The strings of the window live in [`po/`](po/). Copy `po/fedy.pot` to `po/<language>.po`, translate it and open a pull request. Plugin descriptions are not translated.

## Contributing

Report bugs and request software in the [issue tracker](https://github.com/rpmfusion-infra/fedy/issues). Pull requests are welcome; run `make check` first. The layouts in `data/ui/` are [Blueprint](https://jwestman.pages.gitlab.gnome.org/blueprint-compiler/) files; `make` compiles them before `./fedy gui` runs from a checkout.

```sh
git clone https://github.com/rpmfusion-infra/fedy
```

The source is also mirrored to GitLab. Contributors are listed in [CREDITS](CREDITS) and the changes of each release in [CHANGELOG.md](CHANGELOG.md).

## License

Fedy is free software under the [GNU General Public License](LICENSE), version 3 or later. It comes without any warranty.

# Fedy

Install the codecs, drivers and applications Fedora does not ship, with a few clicks.

[![Copr build status](https://copr.fedorainfracloud.org/coprs/kwizart/fedy/package/fedy/status_image/last_build.png)](https://copr.fedorainfracloud.org/coprs/kwizart/fedy/package/fedy/)
[![CI](https://github.com/rpmfusion-infra/fedy/actions/workflows/ci.yml/badge.svg)](https://github.com/rpmfusion-infra/fedy/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-GPLv3-green)](LICENSE)

![The Fedy window with its categories and a list of applications](fedy-screenshot-0.png)

## Installation

```sh
# RPM Fusion
sudo dnf install https://download1.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm https://download1.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm

# Fedy COPR
sudo dnf copr enable kwizart/fedy

sudo dnf install fedy
```

This page is the only source of installation instructions. Do not follow others.

## Usage

Start Fedy from the application overview, or run `fedy` in a terminal. Each entry has a button to install or remove it. Start typing to search; `Ctrl+?` lists the keyboard shortcuts.

| Category | For example |
|----------|-------------|
| Apps | password managers, chat, VPN and media |
| Browsers | Brave, LibreWolf, Tor Browser, Vivaldi |
| Command Line | Nushell, Yazi, Neomutt and cloud tools |
| Development Tools | editors, IDEs, SDKs and toolchains |
| Drivers | printers, Wi-Fi and other hardware |
| Themes | GTK and icon themes |
| Tweaks | system settings |
| Utilities | codecs, fonts, archive formats and encryption |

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
- Commands run without a shell, so pipes and `&&` belong in a script.
- `run-as-root` runs a command, or with `-s` a script, as root.

The directories under [`plugins/`](plugins/) are working examples.

## Contributing

Report bugs and request software in the [issue tracker](https://github.com/rpmfusion-infra/fedy/issues). Pull requests are welcome; run `make check` first.

```sh
git clone https://github.com/rpmfusion-infra/fedy
```

The source is also mirrored to GitLab. Contributors are listed in [CREDITS](CREDITS) and the changes of each release in [CHANGELOG.md](CHANGELOG.md).

## License

Fedy is free software under the [GNU General Public License](LICENSE), version 3 or later. It comes without any warranty.

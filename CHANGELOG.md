## Unreleased

#### Upgrade notes
- On Enterprise Linux 9 and 10, CUDA Toolkit of earlier versions installed RPM Fusion's legacy 580xx driver, and Fedy keeps it. To switch a Turing or newer card to NVIDIA's driver, remove the `exclude=` line from /etc/yum.repos.d/cuda-rhel*.repo if there is one, run `sudo dnf module reset nvidia-driver` on 9, then `sudo dnf install --allowerasing nvidia-open`.
- For a card older than Turing on Enterprise Linux 9 or 10, install the 580xx driver entry before CUDA Toolkit.
- On Oracle Linux with the UEK kernel, the driver module of CUDA Toolkit may fail to build: that kernel was built with a newer compiler than the system default.

#### Fixed
- CUDA Toolkit on Enterprise Linux 9 and 10 installs NVIDIA's current open driver instead of the legacy 580xx driver, unless an RPM Fusion driver is already installed.

## 7.2.1 (2026-12-31)

#### Upgrade notes
- Fedy can no longer remove Rambox. To remove an installed copy, run `sudo dnf remove Rambox`.

#### Changed
- Removed Rambox: it installed the discontinued Community Edition from 2022, which gets no security fixes.

## 7.2.0 (2026-12-31)

#### Upgrade notes
- The entries removed below no longer appear in Fedy, so it cannot remove those programs anymore. Installed copies stay and keep updating from the COPR. To remove one, run `sudo dnf remove` with `anytype`, `brother-mfc-l3750cdw`, `brother-mfc-l3770cdw`, `chatgpt-desktop`, `claude-code`, `claude-desktop`, `epson-inkjet-printer-escpr2`, `hiddify`, `mongodb-compass`, `obsidian`, `veracrypt`, `veracrypt-console`, `drawio` or `yaak`.

#### Changed
- Removed Anytype, the Brother MFC-L3750CDW and MFC-L3770CDW drivers, ChatGPT, Claude Code, Claude Desktop, the Epson ESC/P-R 2 driver, Hiddify, MongoDB Compass, Obsidian, VeraCrypt, VeraCrypt Console, draw.io and Yaak: their licenses are not allowed in Fedora COPR, where the packages came from.
- Claude Desktop (community) is offered on Fedora again, under the name Claude Desktop.

## 7.1.2 (2026-12-31)

#### Upgrade notes
- 7.0.0 and earlier added whoever installed Docker CE, and 7.0.0 whoever installed Sniffnet, to the `docker` or `sniffnet` group, and nothing revokes it. Check `getent group docker sniffnet` and remove users who are not administrators with `sudo gpasswd -d USER docker` (or `sniffnet`).
- Removing an ARM toolchain installed by 7.0.0 or older does not restore Fedora's cross binutils. If you need them, run `sudo dnf install binutils-arm-linux-gnu gcc-arm-linux-gnu`.

#### Fixed
- Teams for Linux installs again: its signing key was missing from 7.1.0 and 7.1.1.
- A failed Remove of 1Password, Brave, Claude Desktop (community), Enpass, GitHub CLI, GitHub Desktop, Google Cloud SDK, Grok Build, Synology Drive, Tonfotos or Warp keeps the repository, so the program still gets updates.
- Removing Resilio Sync installed from the resilio-sync package reports a failure instead of success; remove it with `dnf`.
- Removing the Broadcom b43 firmware installs Fedora's free firmware (b43-openfwwf) again.
- Removing Google Web Designer also removes its repository and defaults file.
- Removing the archive formats also removes the 7-Zip package their installation added (7zip-standalone).
- A failed download or unpacking no longer leaves CLion, IntelliJ IDEA, PyCharm Professional, LightTable, Postman, JetBrains Toolbox, Eclipse or Android Studio half installed and shown as installed.
- Installing Arduino no longer unpacks over a copy in a versioned directory such as /opt/arduino-1.8.19, which Remove then deleted.
- Multimedia codecs no longer show as installed when the multimedia group could not be installed.
- Installing one longterm kernel series no longer hides the other one and its Remove button.
- Removing the ARM toolchain brings back Fedora's cross binutils on systems with very many packages too.
- The Microsoft core fonts entry says that it installs a builder, which you have to start to get the fonts.
- Yatta Eclipse Launcher gets a menu entry. If it is already installed, remove and install it again.
- CUDA Toolkit installs the NVIDIA driver from RPM Fusion on Enterprise Linux 9 and 10 and Oracle Linux, instead of reporting a failed Install; this also keeps the 580xx driver installable on 9.
- Oracle Linux running the UEK kernel no longer offers the NVIDIA legacy drivers, the Broadcom Wi-Fi driver and VirtualBox, whose modules cannot be built for it; installed ones stay removable.
- Removing Google Chrome no longer deletes the repository and settings files of Fedora's third-party repositories package.
- Google Chrome installed on Fedora 45 now gets updates, also when third-party repositories are not enabled.
- Export Programs and Automatic Backup start in the home folder instead of Fedy's own, where saving was refused on systems without a file chooser portal.
- Automatic Backup stays off when the chosen file cannot be written.
- When the automatic backup cannot be updated after the window was closed, Fedy shows the window with the error instead of quitting.
- Declining "Run Anyway?" no longer reports that the install or removal failed.
- A warning rule of your own without a description no longer hangs a program on "Working…" or leaves the window empty.
- Saving a preference keeps a symlinked settings.json.
- `make install` as root with a restrictive umask leaves the translations and the icon cache readable.

#### Security
- The confirmation warning also reads scripts that a plugin command names with quotes or an absolute path.
- The Eclipse installers reject unexpected release and product names from the mirror and check the download against the SHA-512 from download.eclipse.org.

## 7.1.1 (2026-12-31)

#### Fixed
- The NVIDIA beta driver entry is back and takes the driver from RPM Fusion's NVIDIA driver repository for Rawhide; in earlier versions it installed the stable driver.
- Glide, a media player, is listed under Multimedia instead of Browsers.

## 7.1.0 (2026-12-31)

#### Changed
- The NVIDIA beta driver entry is gone: its COPR has no driver, so it installed the stable one. After using it, run `sudo dnf copr disable kwizart/nvidia-driver-rawhide`; the driver itself stays.
- Docker CE and Sniffnet add only administrators (group wheel) to their group.
- Claude Desktop is listed once: Fedora offers the official build from the fedora-extras COPR, Enterprise Linux the community repack. An installed community build stays listed on Fedora.
- aarch64 no longer offers the ARM toolchains, Tor Browser, Tonfotos and the Surface kernel.
- CUDA Toolkit is listed under Drivers, because it installs the NVIDIA driver: program import no longer preselects it.

#### Fixed
- A status command that is flagged and not run no longer counts as "not installed": nothing is installed, removed or dropped from the automatic backup.
- The sidebar headings stay when a window is narrowed or widened, a narrow window shows the search field, and a finished task leaves no spinner behind.
- Automatic Backup stays as it was and says so when the setting cannot be saved, and `fedy import` reads from a pipe.
- A user plugin with a missing or wrong-typed field, or a flagged status command, no longer empties the window or hangs or fails the terminal commands.
- A user plugin with the name of an included program is ignored.
- `fedy --list` and `--add` hide the same programs as the window.
- Terminal commands keep the user's LANGUAGE for plugin commands, `fedy backup` fails when the setting cannot be saved, `-af` and `-rf` work again, and checkouts in a path with spaces and absolute script paths in `run-as-root -s` work.
- A sidebar category can no longer be deselected, which broke the category shortcuts; a language change keeps the size of a maximized window's normal state; the shortcuts search finds Close; closing no longer logs errors from the sidebar.
- Enterprise Linux and Oracle Linux no longer offer the remaining programs that cannot be installed there; Paper is offered on x86_64 only.
- Numix themes installed before Fedora 45 can be removed again.
- A damaged download is deleted so that the next Install fetches it again, and a leftover directory no longer breaks PhpStorm, RubyMine and WebStorm.
- Installing PhpStorm, RubyMine or Arduino no longer deletes copies installed by hand in /opt.
- Removing Arduino or SmartGit installed by an earlier version also removes its menu entry and icons, and removing BitTorrent Sync keeps the `rslsync` of the resilio-sync package.
- LightTable installs the GTK 2 and GConf libraries it needs, PhpStorm and WebStorm get their icons again, and RubyMine windows are matched to its menu entry.
- Arduino no longer installs any JDK and the Yatta launcher installs only Java 25.
- `make install` removes files of earlier versions and no longer leaves root-owned files in the source directory.
- Element removes the old openSUSE signing key on RPM 6.
- Remove reports a failed removal, removes the second codec library too, and no longer fails after a successful Epson removal on Enterprise Linux.
- Parallel `make install` no longer loses plugins, a failed UI build keeps the installed version, the compiled UI files are readable under a restrictive umask, and a symlinked `/usr/share/fedy` is replaced instead of its target being emptied.
- Programs installed from a terminal with a restrictive umask are no longer readable by root only.
- Crow Translate, Alacritty, pamixer, Waybar, the Papirus icons and Wike are installed from the distribution instead of dead or outdated COPRs.
- Removing Edge, Google Chrome, Vivaldi and Google Earth Pro also removes the repository their package adds.
- Remove no longer reports a failure when the COPR of a removed program was never enabled.
- Removing the Surface kernel while it is running is refused before anything changes.
- Touchpad tap asks for the password before changing anything, and Revert restores the previous tap-to-click setting.
- Oracle JDK detects and removes only JDK 25 and 8, not other versions installed by hand.
- CUDA NVIDIA machine learning no longer claims to install libraries.
- Enterprise Linux no longer offers the NVIDIA GPU driver (use the 580xx entry), Enterprise Linux 9 no longer offers Photoflare and Warp, and Fedora 43 no longer offers the 580xx driver. Installed copies stay removable, as does Azure CLI on Enterprise Linux 10.
- Google Cloud SDK installs on Enterprise Linux 10, and Warp stops when its key cannot be imported.
- Disable Wayland is offered on Enterprise Linux 9 again.
- README enables CRB on Enterprise Linux, without which Azure CLI does not install on Enterprise Linux 9.
- The soft-float ARM toolchain installs next to Fedora's cross compiler again: it replaces `binutils-arm-linux-gnu`, and Remove restores it.
- CUDA Toolkit installs on Fedora aarch64 and Oracle Linux, and Install reports a failed driver library or compiler step.
- Removing the Microsoft fonts also removes the built font packages, BitTorrent Sync leaves no link behind, and the hard-float ARM toolchain no longer removes Fedora's cross compiler.
- Removing the GNOME development tools keeps the shared build tools, b43-firmware keeps the free firmware, CLion gets its icon, and installers skip the obsolete Java 8 packages.

#### Security
- The window marks programs of user plugins as "User plugin", as their names can look like those of included programs.
- Programs unpacked to /opt belong to root and not to the user recorded in the archive; reinstall them to correct existing ones.
- NVIDIA's machine learning repository is used over HTTPS, Edge packages are signature checked, removing Docker CE removes the user from the docker group, and more spellings of destructive commands are detected.
- `make install` and `make uninstall` remove the polkit policies and menu entries of older source installs.
- Quoted globs such as `rm -rf "$HOME"/*` are detected as destructive.
- Existing Edge installs on Fedora and CUDA NVIDIA machine learning installs keep their old repository: Remove, then Install, to fix it. Removing the latter also uninstalls libcudnn and libnccl.
- Teams for Linux imports only the Teams signing key. Earlier installs also trust an unrelated "BackupPilot Repo" key; delete it with `sudo rpmkeys --delete 77a763264d32e3975fd9fb549f6da9a97debf982`, or on Enterprise Linux with `sudo rpm -e gpg-pubkey-7debf982-\*`.

## 7.0.0 (2026-12-30)

#### Added
- AppFlowy, Delta Chat, FlClash, Goose, Angry IP Scanner, Nuclear, Sniffnet and Zettlr, from the fedora-extras COPR.

#### Changed
- The code is split into ES modules under `src/`, with desktop files and icons under `data/`.
- The window, Preferences and the shortcuts are Blueprint files. Building needs `blueprint-compiler`; to run from a checkout, run `make` first.

#### Fixed
- A program with a running task cannot be started again, and Import Programs installs what it lists even when the window is out of date.
- The open window no longer overwrites a backup setting changed with `fedy backup`.
- Automatic Backup refuses a file that is not a program list, and writes through a symlink instead of replacing it.
- An incomplete or malformed user plugin no longer breaks the window or hangs the terminal commands.
- Programs are sorted alphabetically, whether their name starts with a capital letter or not.
- `fedy export` and `fedy backup` refuse an unknown option instead of writing a file with its name.
- The older options report a word they cannot use instead of dropping it, and remove before they add, one at a time.
- `fedy list --installed` and `fedy info` no longer call an applied tweak installed.
- The warning about a suspicious command names an option that works.
- Enterprise Linux no longer offers programs that cannot be installed there, or that would leave a broken repository behind.
- Numix themes are hidden on Fedora 45 and newer, where their packages no longer exist.
- Docker, MongoDB and Temurin use the right repositories on Enterprise Linux.
- Install and remove scripts report a failed step instead of success.
- Downloads are fetched anew instead of resuming an old file; Firefox Developer Edition no longer takes over `/opt/firefox`.
- Removing gives back what installing replaced: the SELinux mode, the Intel media driver, the Arduino desktop entries, and it no longer removes an NVIDIA driver it did not install.
- Cleanup deletes only files, not folders or links with a matching name.
- Disable mouse acceleration and Touchpad tap set options the libinput driver reads.
- Spotify, both long term kernels, the Eclipse icon, the NVIDIA legacy descriptions and the x86_64-only programs behave as described.
- `make install` fails when a file cannot be copied.
- The package requires polkit.
- README lists the installation steps for Enterprise Linux and the current categories.

#### Security
- Every step that needs root asks for the password; an earlier approval is no longer reused.
- Names with control characters in an imported list are ignored, so a list cannot change what the terminal shows.
- ONLYOFFICE, Insync and Light Table are downloaded over HTTPS.
- The warning about destructive commands also sees commands started through `run-as-root`, `sudo` or `pkexec`.
- `sudo make install` no longer leaves installed files owned by the user who built them.
- Docker says that installing it adds you to the docker group, which amounts to root access.
- Firefox Developer Edition is installed owned by root, so one user cannot change what others run. It no longer updates itself: install it again to update. Existing installations keep their owner until reinstalled.
- A `__proto__` key or category in the configuration or a user plugin is ignored instead of changing every object in Fedy.

## 6.7.0 (2026-12-30)

#### Added
- 23 programs from the fedora-extras COPR: balenaEtcher, CC Switch, electerm, Ensu, Ente Auth, Ente CLI, Ente Photos, Freelens, Gitify, Hiddify, Inso, Insomnia, MarkText, MongoDB Compass, MQTTX, MQTTX CLI, OpenCode, Rclone UI, SiYuan, VeraCrypt Console, Vesktop, Yaak and ytDownloader.
- An Installed view lists the installed programs of all categories.

#### Changed
- The sidebar groups the categories into Apps and System and shows an icon for each.
- The license of a program is in the tooltip of its row.

## 6.6.0 (2026-12-30)

#### Changed
- The window opens with `fedy gui`, like the other commands. `fedy --gui` still works.

## 6.5.0 (2026-12-30)

#### Changed
- **Breaking:** `fedy` in a terminal shows the commands. `fedy --gui` opens the window; the application entry does this.

## 6.4.1 (2026-12-30)

#### Fixed
- The search in the window finds programs of all categories, not only of the open one.

## 6.4.0 (2026-12-30)

#### Added
- Commands for the terminal: `fedy search`, `list`, `info`, `install`, `remove`, `export`, `import`, `backup` and `help`. `import` asks which programs to install; the older options keep working.

## 6.3.0 (2026-12-30)

#### Added
- Export Programs and Import Programs in the main menu: save the installed programs to a file and install them on another or a fresh system.
- Automatic Backup in Preferences keeps such a file up to date.

## 6.2.0 (2026-12-30)

#### Added
- VSCodium and Beekeeper Studio, installed from their own package repositories.
- Anytype, Bruno, Cherry Studio, Clash Verge, draw.io, Ferdium, Heroic Games Launcher, Pear Desktop and Super Productivity, installed from the `maltekiefer/fedora-extras` COPR.

#### Changed
- The large categories are split: AI, Communication, File Sharing, Games, IDEs and Editors, Multimedia, Office, Remote Access, Security and Terminals.
- Categories are sorted by their translated name. Ctrl+Page Up and Ctrl+Page Down switch to the previous or next category.
- The window opens 720 pixels high, limited by the screen, to show all categories.

## 6.1.0 (2026-12-29)

#### Changed
- Narrow windows, as on phones, show icons instead of text on the Install and Remove buttons.

## 6.0.0 (2026-12-29)

#### Changed
- The window uses GTK4 and libadwaita. **Breaking:** EPEL 8 is no longer supported.
- In narrow windows the categories and the list are shown one at a time.

## 5.9.0 (2026-12-29)

#### Added
- Gopeed, Kelivo, LocalSend, OpenIDEA, ServerBox, TeleDrive and Throne, installed from the `maltekiefer/fedora-extras` COPR.

#### Changed
- Programs that only run on x86 are no longer listed on ARM computers.
- The window works down to 360 pixels wide, as on phones: the sidebar becomes a drop-down, and names and descriptions wrap instead of being cut off.

## 5.8.0 (2026-12-29)

#### Added
- Aeri, Motty, Orca IDE and Grok Build CLI, installed from the `maltekiefer/fedora-extras` COPR.
- Preferences (`Ctrl+,`) to choose the language and a light or dark style; by default both follow the system.
- The window can be translated; German, French, Italian, Spanish, Portuguese, Russian and Simplified Chinese are included.

#### Changed
- Cursor is listed as "Grok Build", its new name. Searching for "Cursor" still finds it.
- VeraCrypt moved from `Utilities` to `Apps`.
- Categories are listed in a sidebar instead of tabs, so the window needs far less width and fits small screens.
- Notifications use GNotification; Fedy no longer needs libnotify.

#### Fixed
- Plugin icons are sharp on high-resolution screens.

## 5.7.1 (2026-12-29)

#### Changed
- The About window shows the version and the links, no longer the list of changes. "Full Changelog" opens it.

## 5.7.0 (2026-12-29)

#### Added
- VeraCrypt and Mattermost, installed from the `maltekiefer/fedora-extras` COPR.
- A main menu with "About Fedy": the version, what is new and links to the project.
- Keyboard shortcuts: type or `Ctrl+F` to search, `Alt+1` to `Alt+8` for categories, `Ctrl+?` lists them all.

#### Changed
- Browsers and command line tools moved from `Apps` to their own categories, `Browsers` and `Command Line`.
- The warning before a suspicious command offers "Cancel" and "Run Anyway" instead of "Yes" and "No".
- Status and notification texts follow the GNOME writing style.

#### Fixed
- Plugin names with `&` or `<` are shown correctly, and searching no longer matches the formatting of names.
- The Eclipse, PyCharm, GNOME development and tweak plugins show their license.
- Software centers can read the description of Fedy again, and it no longer mentions Adobe Flash or Oracle Java.

## 5.6.0 (2026-12-28)

#### Added
- Proton Meet, installed from the `maltekiefer/fedora-extras` COPR.
- Proton Mail Bridge, installed from the `maltekiefer/fedora-extras` COPR.

## 5.5.0 (2026-12-28)

#### Added
- Ghostty, installed from the `maltekiefer/fedora-extras` COPR.
- Rio, installed from the `maltekiefer/fedora-extras` COPR.
- WezTerm, installed from the `wezfurlong/wezterm-nightly` COPR.
- Wave Terminal, installed from the `maltekiefer/fedora-extras` COPR.
- Tabby, installed from the `maltekiefer/fedora-extras` COPR.

## 5.4.0 (2026-12-27)

#### Added
- Proton Pass, installed from the `maltekiefer/fedora-extras` COPR.
- Lumo, installed from the `maltekiefer/fedora-extras` COPR.

## 5.3.1 (2026-12-27)

#### Changed
- App descriptions no longer name the COPR the package comes from.
- Apps that showed a substitute icon now ship the logo of the project.

#### Fixed
- App icons that are not in the icon theme are scaled to 48 px instead of
  showing at the size of the file.

## 5.3.0 (2026-12-27)

#### Added
- Sunshine, installed from the `lizardbyte/stable` COPR of its developer.
- RustDesk, installed from the `maltekiefer/fedora-extras` COPR.

## 5.2.0 (2026-12-26)

#### Added
- LibreWolf, installed from the vendor repository.
- Mullvad Browser, installed from the vendor repository.
- Tor Browser, installed through `torbrowser-launcher`.
- Zen Browser, installed from the `maltekiefer/fedora-extras` COPR.

#### Fixed
- Every plugin ships an icon, so apps that are not installed no longer show a
  placeholder.
- Removing Mullvad VPN keeps the repository while Mullvad Browser is installed.

## 5.1.21 (2026-12-26)

#### Removed
- Plugins whose software can no longer be installed or is discontinued: Atom,
  Blanket, Eclipse (Automotive, Parallel, Reporting, Testing), exFAT, Flash
  (NPAPI, PPAPI), Google Play Music Manager, Google Talk Plugin, Kernel Longterm
  (5.15, 6.1, 6.6), Plex, PulseAudio Bluetooth (freeworld), Quilter, Skype,
  WPS Office, wxHexEditor. Software already installed with them stays; remove it
  with `dnf`.

#### Changed
- Element Desktop is installed from the `maltekiefer/fedora-extras` COPR instead
  of the openSUSE repository. An existing install shows as not installed;
  installing it again replaces the package.

#### Fixed
- Install, status or removal of: Eclipse Standard, GitFiend, GNOME development,
  Google Cloud SDK, Google Web Designer, IntelliJ IDEA (Community, Ultimate),
  Java JDK (now 25), Java JRE, JetBrains Toolbox, MongoDB (now 8.0), NeoMutt,
  PhotoFlare, Proton VPN, PyCharm Professional, Qogir theme and icons, RStudio,
  Slack, SmartGit, Syncthing, ThrottleD, VirtualBox guest additions, Windsurf
  (now Devin Desktop).
- Hide Numix on Fedora 45 and Disable Wayland on Fedora 44 and newer.

#### Security
- WPS Office read its download link from a domain that now redirects to an
  unrelated site and installed the linked RPM as root. The plugin is removed.

## 5.1.20 (2026-12-26)
#### Removed
- BlueJeans plugin, the service is discontinued.

#### Fixed
- `fedy` passes arguments containing spaces through unsplit.
- Mullvad VPN leaves no repository behind, and codecs removal works on EL point releases.
- Remove actions that left the package or its repository installed, or reported failure after a successful removal.
- Label the COPR build "Claude Desktop (COPR)" to tell it apart from the unofficial repository entry.
- CLI: exit non-zero when an action fails, and refuse `--add` and `--remove` of the same plugin in one run.
- A button no longer runs the opposite action when the plugin state changed after it was drawn.
- Dangerous-command scan: read root-owned and every referenced script, stop flagging ordinary `rm` of single files, and add user rules to the system rules instead of overwriting them.
- Install state of Disable Wayland, the long-term kernels, the rawhide NVIDIA driver, Archive, Glide, Google Cloud SDK, Eclipse Reporting, VirtualBox guest and Plex Media Player.
- Installs on EL8 (`dnf4`), Flash and Google packages on Fedora (`uname -i`), the Docker group member, codecs on EL point releases, and the Bluetooth plugin no longer replaces PipeWire.
- Installs that always failed or reported success after a failed extraction, and the Resilio Sync download URL.

#### Security
- User plugins can no longer replace a system plugin, and the bundled `run-as-root` is found before any other in PATH.
- Teams for Linux: import the signing key without a file in `/tmp`.
- FileBot: verify the signed repository metadata. SmartGit and Yatta: download over https.

### [5.0.6] - 2020-02-03
#### Added
- Merge pull request #39 from MalteKiefer/mongodb - Malte Kiefer
- Merge pull request #43 from MalteKiefer/alacritty - Malte Kiefer
- Merge pull request #45 from MalteKiefer/waybar - Malte Kiefer

#### Changed
- Merge pull request #44 from MalteKiefer/fixed/anydesk - Malte Kiefer
- Fixup pulseaudio category - Nicolas Chauvet

### [5.0.4] - 2020-01-06
#### Added
- Merge pull request #32 from MalteKiefer/azurecli - Malte Kiefer
- Merge pull request #33 from MalteKiefer/msteams - Malte Kiefer
- Merge pull request #37 from MalteKiefer/throttled - Malte Kiefer
- Merge pull request #27 from MalteKiefer/watchman - Nicolas Chauvet (kwizart)
- Merge pull request #25 from MalteKiefer/onedrive - Nicolas Chauvet (kwizart)

#### Changed
- Update google-talkplugin as hangout - Nicolas Chauvet
- [HACK] scale down Cloud_SDK.svg until it can be fixed properly - Nicolas Chauvet
- [HACK] scale down brave_lion.svg until it can be displayed properly - Nicolas Chauvet
- Quiet onlyoffice-desktopeditors status - Nicolas Chauvet
- Quiet gitkraken status - Nicolas Chauvet

#### Removed
- Remove old hangout plugin - Nicolas Chauvet

## Unreleased

### Changed
- Element Desktop is installed from the `maltekiefer/fedora-extras` COPR instead
  of the openSUSE repository. An existing install shows as not installed;
  installing it again replaces the package.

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

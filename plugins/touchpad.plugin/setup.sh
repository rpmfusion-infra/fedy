#!/bin/bash

schema=org.gnome.desktop.peripherals.touchpad
if gsettings get org.gnome.settings-daemon.peripherals.touchpad tap-to-click > /dev/null 2>&1; then
    schema=org.gnome.settings-daemon.peripherals.touchpad
fi
saved="${XDG_STATE_HOME:-$HOME/.local/state}/fedy/tap-to-click"

# Root first: a cancelled password leaves the setting alone
cat <<EOF | run-as-root tee /etc/X11/xorg.conf.d/00-enable-taps.conf > /dev/null 2>&1 || exit 1
Section "InputClass"
       Identifier "tap-by-default"
       MatchIsTouchpad "on"
       Option "TapButton1" "1"
       Option "Tapping" "on"
EndSection
EOF

# Kept for Revert
if [ ! -f "$saved" ]; then
    mkdir -p "${saved%/*}" && gsettings get "$schema" tap-to-click > "$saved"
fi
gsettings set "$schema" tap-to-click true

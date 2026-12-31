#!/bin/bash

schema=org.gnome.desktop.peripherals.touchpad
if gsettings get org.gnome.settings-daemon.peripherals.touchpad tap-to-click > /dev/null 2>&1; then
    schema=org.gnome.settings-daemon.peripherals.touchpad
fi
saved="${XDG_STATE_HOME:-$HOME/.local/state}/fedy/tap-to-click"

run-as-root rm -f /etc/X11/xorg.conf.d/00-enable-taps.conf || exit 1

if [ -s "$saved" ]; then
    gsettings set "$schema" tap-to-click "$(cat "$saved")" && rm -f "$saved"
else
    gsettings reset "$schema" tap-to-click
fi

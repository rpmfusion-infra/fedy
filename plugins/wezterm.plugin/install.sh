#!/bin/bash

# The package is only built for x86_64
[ "$(uname -m)" = x86_64 ] || exit 2

dnf -y copr enable wezfurlong/wezterm-nightly || exit 1
dnf -y install wezterm

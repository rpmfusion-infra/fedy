#!/bin/bash

# The package is only built for x86_64
[ "$(uname -m)" = x86_64 ] || exit 2

dnf -y copr enable maltekiefer/fedora-extras || exit 1
dnf -y install sniffnet || exit 1

# Only members of the group can run the program, which may capture traffic
[ -z "$PKEXEC_UID" ] || usermod -aG sniffnet "$(id -nu "$PKEXEC_UID")"

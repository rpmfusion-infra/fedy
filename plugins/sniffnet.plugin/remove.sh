#!/bin/bash

dnf -y remove sniffnet || exit 1

[ -z "$PKEXEC_UID" ] || gpasswd -d "$(id -nu "$PKEXEC_UID")" sniffnet 2>/dev/null

# Keep the COPR enabled while other packages from it are still installed
if ! rpm -qa --qf '%{VENDOR}\n' | grep -qxF 'Fedora Copr - user maltekiefer'; then
	dnf -y copr remove maltekiefer/fedora-extras || :
fi

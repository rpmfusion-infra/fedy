#!/bin/bash

dnf -y remove protonmail-bridge || exit 1

# Keep the COPR enabled while other packages from it are still installed
if ! rpm -qa --qf '%{VENDOR}\n' | grep -qxF 'Fedora Copr - user maltekiefer'; then
	dnf -y copr remove maltekiefer/fedora-extras || :
fi

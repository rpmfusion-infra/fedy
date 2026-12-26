#!/bin/bash

rm -f '/etc/yum.repos.d/home:jejb1:Element.repo'
dnf -y remove element-desktop || exit 1
rpm -e gpg-pubkey-53325d7e-* &>/dev/null || true

# Keep the COPR enabled while other packages from it are still installed
if ! rpm -qa --qf '%{VENDOR}\n' | grep -qxF 'Fedora Copr - user maltekiefer'; then
	dnf -y copr remove maltekiefer/fedora-extras
fi

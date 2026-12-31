#!/bin/bash

rm -f '/etc/yum.repos.d/home:jejb1:Element.repo'
dnf -y remove element-desktop || exit 1
rpm -e gpg-pubkey-53325d7e-* &>/dev/null || true
# RPM 6 names key packages by the full fingerprint
rpmkeys --delete 7ca35a222e88b210d72e5d5b396c5c6453325d7e &>/dev/null || true

# Keep the COPR enabled while other packages from it are still installed
if ! rpm -qa --qf '%{VENDOR}\n' | grep -qxF 'Fedora Copr - user maltekiefer'; then
	dnf -y copr remove maltekiefer/fedora-extras || :
fi

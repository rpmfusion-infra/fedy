#!/bin/bash

# The package is only built for x86_64
[ "$(uname -m)" = x86_64 ] || exit 2

dnf -y copr enable maltekiefer/fedora-extras || exit 1

# Drop the openSUSE repository used before and move an existing install over
rm -f '/etc/yum.repos.d/home:jejb1:Element.repo'
if rpm --quiet --query element-desktop; then
	dnf -y distro-sync element-desktop || exit 1
else
	dnf -y install element-desktop || exit 1
fi
rpm -e gpg-pubkey-53325d7e-* &>/dev/null || true
# RPM 6 names key packages by the full fingerprint
rpmkeys --delete 7ca35a222e88b210d72e5d5b396c5c6453325d7e &>/dev/null || true

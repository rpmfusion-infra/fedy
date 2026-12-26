#!/bin/bash

# The package is only built for x86_64
[ "$(uname -m)" = x86_64 ] || exit 2

dnf -y copr enable maltekiefer/fedora-extras || exit 1
dnf -y install rustdesk || exit 1
# Unattended access needs the service, as with the vendor package
systemctl enable --now rustdesk

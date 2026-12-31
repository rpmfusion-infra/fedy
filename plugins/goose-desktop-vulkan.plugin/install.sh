#!/bin/bash

# The package is only built for x86_64
[ "$(uname -m)" = x86_64 ] || exit 2

dnf -y copr enable maltekiefer/fedora-extras || exit 1

# The two builds conflict: installing one replaces the other
if rpm --quiet --query goose-desktop; then
	dnf -y swap goose-desktop goose-desktop-vulkan
else
	dnf -y install goose-desktop-vulkan
fi

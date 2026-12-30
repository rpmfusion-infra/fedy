#!/bin/bash

# https://github.com/linux-surface/linux-surface/wiki/Installation-and-Setup
#

curl -fsSLo /etc/yum.repos.d/linux-surface.repo https://pkg.surfacelinux.com/fedora/linux-surface.repo || exit 1
dnf -y install --allowerasing kernel-surface iptsd libwacom-surface || exit 1
dnf -y install surface-secureboot



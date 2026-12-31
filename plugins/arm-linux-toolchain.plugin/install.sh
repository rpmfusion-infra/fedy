#!/bin/bash

# This toolchain additionnally can build user-space apps
dnf copr enable lantw44/arm-linux-gnueabi-toolchain -y || exit 1

# Fedora's cross binutils owns the same files; record what leaves with it for Remove
before=$(rpm -qa --qf '%{NAME}\n')
dnf do -y --allowerasing --action=remove binutils-arm-linux-gnu --action=install arm-linux-gnueabi-{binutils,gcc,glibc} || exit 1
mkdir -p /var/lib/fedy
# a file, not an argument: the list can exceed the exec limit
echo "$before" | grep -vxF -f <(rpm -qa --qf '%{NAME}\n') >> /var/lib/fedy/arm-linux-toolchain.removed || true

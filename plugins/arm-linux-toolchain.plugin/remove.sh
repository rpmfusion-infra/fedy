#!/bin/bash

dnf remove arm-linux-gnueabi-{binutils,gcc,glibc} -y || exit 1
dnf copr disable lantw44/arm-linux-gnueabi-toolchain -y || exit 1

# Bring back what Install replaced
if [ -s /var/lib/fedy/arm-linux-toolchain.removed ]; then
  dnf install -y $(cat /var/lib/fedy/arm-linux-toolchain.removed) || exit 1
fi
rm -f /var/lib/fedy/arm-linux-toolchain.removed

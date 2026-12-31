#!/bin/bash

# This toolchain additionnally can build user-space apps
dnf copr enable lantw44/arm-linux-gnueabi-toolchain -y || exit 1

dnf install arm-linux-gnueabi-{binutils,gcc,glibc} -y

#!/bin/bash

# This toolchain additionnally can build user-space apps
dnf copr enable lantw44/arm-linux-gnueabihf-toolchain -y || exit 1

# The Fedora toolchain is only suitable to build kernel and bootloaders
dnf remove binutils-arm-linux-gnu\* -y

dnf install arm-linux-gnueabihf-{binutils,gcc,glibc} -y

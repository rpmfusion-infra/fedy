#!/bin/bash

# This toolchain additionnally can build user-space apps
dnf copr enable lantw44/arm-linux-gnueabihf-toolchain -y || exit 1

dnf install arm-linux-gnueabihf-{binutils,gcc,glibc} -y

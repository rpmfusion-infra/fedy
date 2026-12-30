#!/bin/bash

dnf remove arm-linux-gnueabihf-{binutils,gcc,glibc} -y || exit 1
dnf copr disable lantw44/arm-linux-gnueabihf-toolchain -y

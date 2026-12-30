#!/bin/bash

dnf remove arm-linux-gnueabi-{binutils,gcc,glibc} -y || exit 1
dnf copr disable lantw44/arm-linux-gnueabi-toolchain -y

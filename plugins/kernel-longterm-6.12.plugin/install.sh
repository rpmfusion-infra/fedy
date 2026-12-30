#!/bin/bash

rpm -q --quiet kernel-devel
kernel_devel_test=$?

if [ $kernel_devel_test == 0 ] ; then
  _devel="kernel-longterm-devel-6.12.*"
fi

dnf copr enable kwizart/kernel-longterm-6.12 -y
dnf install "kernel-longterm-6.12.*" $_devel -y

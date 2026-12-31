#!/bin/bash

# dnf refuses to remove the running kernel, so change nothing
if [[ $(uname -r) == *surface* ]] ; then
  echo "Running kernel-surface refusing to remove, boot another kernel first"
  exit 1
fi

if [ -f /etc/yum.repos.d/linux-surface.repo ]; then
  rm -f /etc/yum.repos.d/linux-surface.repo
fi

# libwacom-surface replaced libwacom, which the desktop needs
if rpm -q --quiet libwacom-surface; then
  dnf -y swap libwacom-surface libwacom --allowerasing || exit 1
fi
dnf remove -y kernel-surface iptsd || exit 1
dnf remove -y surface-secureboot

#!/bin/bash

dnf remove -y claude-desktop-unofficial || exit 1

if [ -f '/etc/yum.repos.d/claude-desktop-unofficial.repo' ] ; then
  rm '/etc/yum.repos.d/claude-desktop-unofficial.repo'
fi

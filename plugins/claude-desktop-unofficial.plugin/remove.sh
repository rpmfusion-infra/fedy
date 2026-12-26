#!/bin/bash

if [ -f '/etc/yum.repos.d/claude-desktop-unofficial.repo' ] ; then
  rm '/etc/yum.repos.d/claude-desktop-unofficial.repo'
fi

dnf remove -y claude-desktop-unofficial

#!/bin/bash

dnf -y remove warp-terminal || exit 1

if [ -f /etc/yum.repos.d/warpdotdev.repo ]; then
  rm -f /etc/yum.repos.d/warpdotdev.repo
fi

#!/bin/bash

dnf -y remove insync || exit 1

if [ -f "/etc/yum.repos.d/insync.repo" ]; then
  rm -f /etc/yum.repos.d/insync.repo
fi

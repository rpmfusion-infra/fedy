#!/bin/bash

dnf -y remove teams-for-linux || exit 1

if [ -f "/etc/yum.repos.d/teams-for-linux.repo" ]; then
  rm -f /etc/yum.repos.d/teams-for-linux.repo
fi

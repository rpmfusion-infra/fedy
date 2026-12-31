#!/bin/bash

dnf -y remove 1password || exit 1

if [ -f /etc/yum.repos.d/1password.repo ]; then
  rm -f /etc/yum.repos.d/1password.repo
fi

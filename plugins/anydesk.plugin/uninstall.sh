#!/bin/bash

dnf -y remove anydesk || exit 1

if [ -f "/etc/yum.repos.d/AnyDesk-Fedora.repo" ]; then
  rm -f /etc/yum.repos.d/AnyDesk-Fedora.repo
fi

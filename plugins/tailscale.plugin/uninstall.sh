#!/bin/bash

dnf -y remove tailscale || exit 1

if [ -f "/etc/yum.repos.d/tailscale.repo" ]; then
  rm -f /etc/yum.repos.d/tailscale.repo
fi

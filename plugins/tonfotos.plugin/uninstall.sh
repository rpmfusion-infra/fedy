#!/bin/bash

dnf -y remove tonfotos || exit 1

if [ -f "/etc/yum.repos.d/tonfotos.repo" ]; then
  rm -f /etc/yum.repos.d/tonfotos.repo
fi

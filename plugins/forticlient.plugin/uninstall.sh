#!/bin/bash

dnf -y remove forticlient || exit 1

if [ -f "/etc/yum.repos.d/fortinet.repo" ]; then
  rm -f /etc/yum.repos.d/fortinet.repo
fi

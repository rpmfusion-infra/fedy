#!/bin/bash

dnf -y remove gh || exit 1

if [ -f "/etc/yum.repos.d/gh-cli.repo" ]; then
  rm -f /etc/yum.repos.d/gh-cli.repo
fi

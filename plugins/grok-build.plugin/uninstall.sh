#!/bin/bash

dnf -y remove cursor || exit 1

if [ -f /etc/yum.repos.d/cursor.repo ]; then
  rm -f /etc/yum.repos.d/cursor.repo
fi

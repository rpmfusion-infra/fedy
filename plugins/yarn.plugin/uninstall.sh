#!/bin/bash

dnf -y remove yarn || exit 1

if [ -f "/etc/yum.repos.d/yarn.repo" ]; then
  rm -f /etc/yum.repos.d/yarn.repo
fi

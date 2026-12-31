#!/bin/bash

dnf -y remove enpass || exit 1

if [ -f /etc/yum.repos.d/enpass-yum.repo ]; then
  rm -f /etc/yum.repos.d/enpass-yum.repo
fi

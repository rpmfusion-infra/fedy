#!/bin/bash

dnf -y remove beekeeper-studio || exit 1
rm -f /etc/yum.repos.d/beekeeper-studio.repo

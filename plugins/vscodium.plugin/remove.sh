#!/bin/bash

dnf -y remove codium || exit 1
rm -f /etc/yum.repos.d/vscodium.repo

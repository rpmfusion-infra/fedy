#!/bin/bash

dnf -y remove filebot || exit 1
rm -f /etc/yum.repos.d/Filebot-Fedora.repo

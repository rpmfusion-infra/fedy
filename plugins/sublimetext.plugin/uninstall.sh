#!/bin/bash

dnf -y remove sublime-text || exit 1
rm -rf /etc/yum.repos.d/sublime-text.repo

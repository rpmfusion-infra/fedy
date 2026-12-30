#!/bin/bash

if command rpm --query --quiet code; then
    dnf -y remove code || exit 1
    rm -f /etc/yum.repos.d/vscode.repo
fi

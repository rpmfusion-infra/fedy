#!/bin/bash

dnf -y remove docker-ce || exit 1

# The group amounts to root access
[ -z "$PKEXEC_UID" ] || gpasswd -d "$(id -nu "$PKEXEC_UID")" docker 2>/dev/null
rm -f /etc/yum.repos.d/docker-ce.repo

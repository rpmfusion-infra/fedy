#!/bin/bash

[ -n "$(rpm -E '%{?rhel}')" ] && dist=centos || dist=fedora

if dnf5 --version &>/dev/null; then
  dnf5 config-manager addrepo --from-repofile=https://download.docker.com/linux/fedora/docker-ce.repo
else
  dnf config-manager --add-repo https://download.docker.com/linux/$dist/docker-ce.repo -y
fi

dnf install docker-ce -y || exit 1

# under pkexec USER is root. The group amounts to root access, so only administrators join
if [ -n "$PKEXEC_UID" ] && id -nG "$(id -nu "$PKEXEC_UID")" | tr ' ' '\n' | grep -qx wheel; then
  usermod -aG docker "$(id -nu "$PKEXEC_UID")"
fi
systemctl enable docker
systemctl start docker

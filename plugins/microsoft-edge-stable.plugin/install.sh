#!/bin/bash

rpm --import https://packages.microsoft.com/keys/microsoft.asc

if dnf5 --version &>/dev/null; then
  dnf5 config-manager addrepo --from-repofile=https://packages.microsoft.com/yumrepos/edge/config.repo --save-filename=microsoft-edge-stable --overwrite
  # Microsoft's repository file turns signature checks off
  sed -i 's/^gpgcheck=0/gpgcheck=1/; s|^gpgkey=.*|gpgkey=https://packages.microsoft.com/keys/microsoft.asc|' /etc/yum.repos.d/microsoft-edge-stable.repo || exit 1
else
  dnf config-manager --add-repo https://packages.microsoft.com/yumrepos/edge
fi

dnf install microsoft-edge-stable -y

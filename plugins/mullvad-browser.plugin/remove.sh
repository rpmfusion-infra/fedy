#!/bin/bash

dnf -y remove mullvad-browser || exit 1
# Keep the repository while Mullvad VPN is installed
rpm --quiet --query mullvad-vpn || rm -f /etc/yum.repos.d/mullvad.repo

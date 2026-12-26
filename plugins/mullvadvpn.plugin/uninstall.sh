#!/bin/bash

dnf -y remove mullvad-vpn || exit 1

rm -f /etc/yum.repos.d/mullvad-vpn.repo
# Keep the repository while Mullvad Browser is installed
rpm --quiet --query mullvad-browser || rm -f /etc/yum.repos.d/mullvad.repo

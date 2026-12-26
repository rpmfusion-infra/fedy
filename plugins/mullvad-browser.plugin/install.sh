#!/bin/bash

# https://mullvad.net/en/download/browser/linux
# The repository is shared with the Mullvad VPN plugin
curl -fsSL -o /etc/yum.repos.d/mullvad.repo https://repository.mullvad.net/rpm/stable/mullvad.repo || exit 1
dnf -y install mullvad-browser

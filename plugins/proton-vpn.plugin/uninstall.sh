#!/bin/bash

dnf remove -y proton-vpn-gnome-desktop proton-vpn-cli proton-vpn-daemon

if [ -f "/etc/yum.repos.d/protonvpn.repo" ]; then
  rm -f /etc/yum.repos.d/protonvpn.repo
fi

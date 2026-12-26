#!/bin/bash

rm -f /etc/yum.repos.d/mullvad.repo /etc/yum.repos.d/mullvad-vpn.repo

dnf -y remove mullvad-vpn

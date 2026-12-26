#!/bin/bash

# https://librewolf.net/installation/fedora/
curl -fsSL -o /etc/yum.repos.d/librewolf.repo https://repo.librewolf.net/librewolf.repo || exit 1
dnf -y install librewolf

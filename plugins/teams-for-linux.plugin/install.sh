#!/bin/bash

rpm --import https://repo.teamsforlinux.de/teams-for-linux.asc || exit 1

cat > /etc/yum.repos.d/teams-for-linux.repo << "EOF" 
[teams-for-linux]
name=Repo for the unofficial Teams for Linux package
baseurl=https://repo.teamsforlinux.de/rpm/
enabled=1
gpgcheck=1
EOF

dnf install teams-for-linux -y

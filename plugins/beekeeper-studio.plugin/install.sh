#!/bin/bash

rpm --import https://rpm.beekeeperstudio.io/beekeeper.key || exit 1

cat <<EOF > /etc/yum.repos.d/beekeeper-studio.repo
[beekeeper-studio]
name=Beekeeper Studio
baseurl=https://rpm.beekeeperstudio.io/repo/
enabled=1
gpgcheck=1
gpgkey=https://rpm.beekeeperstudio.io/beekeeper.key
EOF

dnf -y install beekeeper-studio

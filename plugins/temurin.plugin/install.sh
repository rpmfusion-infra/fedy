#!/bin/bash

# Adoptium has "rhel" for all rebuilds
[ -n "$(rpm -E '%{?rhel}')" ] && distro=rhel || distro=fedora

cat <<EOF > /etc/yum.repos.d/adoptium.repo
[Adoptium]
name=Adoptium
baseurl=https://packages.adoptium.net/artifactory/rpm/${DISTRIBUTION_NAME:-$distro}/\$releasever/\$basearch
enabled=1
gpgcheck=1
gpgkey=https://packages.adoptium.net/artifactory/api/gpg/key/public
EOF

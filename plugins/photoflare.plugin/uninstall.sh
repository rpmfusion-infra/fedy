#!/bin/bash

rm -rf /opt/photoflare
rm -f /usr/local/bin/photoflare /usr/local/share/applications/photoflare.desktop \
      /usr/local/share/icons/hicolor/scalable/apps/photoflare.svg

# Leftovers of the old COPR based install
rm -f /etc/yum.repos.d/_copr*adriend*photoflare.repo
if rpm --quiet --query photoflare; then
  dnf -y remove photoflare
fi

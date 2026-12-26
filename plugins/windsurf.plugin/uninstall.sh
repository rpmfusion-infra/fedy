#!/bin/bash

rm -f /etc/yum.repos.d/windsurf.repo
for pkg in windsurf devin-desktop; do
	if rpm -q "$pkg" >/dev/null; then dnf remove -y "$pkg" || exit 1; fi
done

rm -f /usr/bin/devin-desktop /usr/share/applications/devin-desktop.desktop
rm -rf /opt/devin-desktop

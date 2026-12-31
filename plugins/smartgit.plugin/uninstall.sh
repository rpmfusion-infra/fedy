#!/bin/bash

# What the vendor's add-menuitem.sh added; older installs belong to another user, so never run their copy
xdg-desktop-menu uninstall syntevo-smartgit.desktop
for size in 32 48 64 128; do
	xdg-icon-resource uninstall --size "$size" syntevo-smartgit-9db9c4c437cb92e73b1092e71611413a
done

rm -f "/usr/bin/smartgit"
rm -rf "/opt/smartgit"

#!/bin/bash

PACKAGE="standard"

rm -f "/usr/bin/eclipse-$PACKAGE"
rm -f "/usr/share/applications/eclipse-$PACKAGE.desktop"
rm -rf "/opt/eclipse-$PACKAGE"

# The icon is shared: keep it while another Eclipse is installed
if ! ls -d /opt/eclipse-* >/dev/null 2>&1; then
	xdg-icon-resource uninstall --novendor --size 256 "eclipse"
	gtk-update-icon-cache -f -t /usr/share/icons/hicolor
fi

#!/bin/bash

rm -f /usr/share/icons/hicolor/scalable/apps/clion.svg

gtk-update-icon-cache -f -t /usr/share/icons/hicolor

rm -f "/usr/bin/clion"
rm -f "/usr/share/applications/clion.desktop"
rm -rf "/opt/clion"

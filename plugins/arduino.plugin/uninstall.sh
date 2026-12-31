#!/bin/bash

rm -f "/usr/local/share/applications/arduino.desktop"

# What the vendor's install.sh added; older installs belong to the first user, so never run their copy
xdg-desktop-menu uninstall arduino-arduinoide.desktop
for size in 16 24 32 48 64 72 96 128 256; do
	xdg-icon-resource uninstall --size "$size" arduino-arduinoide
	xdg-icon-resource uninstall --context mimetypes --size "$size" text-x-arduino
done
rm -f /usr/share/mime/packages/arduino-arduinoide.xml
update-mime-database /usr/share/mime
[ "$(readlink /usr/local/bin/arduino)" != /opt/arduino/arduino ] || rm -f /usr/local/bin/arduino

rm -f "/usr/bin/arduino"
rm -rf "/opt/arduino"

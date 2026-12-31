#!/bin/bash

rm -f "/usr/local/share/applications/arduino.desktop"

# Older installs belong to the first user: never run their files as root
[ -x /opt/arduino/install.sh ] && [ "$(stat -c %u /opt/arduino/install.sh)" = 0 ] && /opt/arduino/install.sh -u

rm -f "/usr/bin/arduino"
rm -rf "/opt/arduino"

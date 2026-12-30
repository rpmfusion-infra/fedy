#!/bin/bash

rm -f "/usr/local/share/applications/arduino.desktop"

[ -x /opt/arduino/install.sh ] && /opt/arduino/install.sh -u

rm -f "/usr/bin/arduino"
rm -rf "/opt/arduino"

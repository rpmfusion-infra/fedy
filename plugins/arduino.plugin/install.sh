#!/bin/bash

if [[ "$(uname -m)" = "x86_64" ]]; then
	ARCH="64"
else
	ARCH="32"
fi

CACHEDIR="/var/cache/fedy/arduino";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"
VERSION=$(wget -qO- "https://api.github.com/repos/arduino/Arduino/releases/latest" | grep -Po '"tag_name": "\K[0-9.]+')
FILE=arduino-$VERSION-linux$ARCH.tar.xz
URL=https://downloads.arduino.cc/$FILE

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

tar --no-same-owner -xf "$FILE" -C "/opt/" || { rm -f "$FILE"; exit 1; }
# Keep a copy that is already there
[[ ! -e /opt/arduino ]] || mv /opt/arduino "/opt/arduino.$(date +%s)" || exit 1
mv "/opt/arduino-$VERSION" "/opt/arduino" || exit 1

ln -sf "/opt/arduino/arduino" "/usr/bin/arduino"
/opt/arduino/install.sh

if [ -f "$HOME/.local/share/applications/arduino.desktop" ]; then
    rm -f "$HOME/.local/share/applications/arduino.desktop"
fi

if [ -f "$HOME/Desktop/arduino.desktop" ]; then
    rm -f "$HOME/Desktop/arduino.desktop"
fi

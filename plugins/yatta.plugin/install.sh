#!/bin/bash

# installing java just to ensure it is available 
dnf -y install java-25-openjdk-devel

# Switching to cache directory

CACHEDIR="/var/cache/fedy/yatta";

mkdir -p "$CACHEDIR"
cd "$CACHEDIR"


if [[ "$(uname -m)" = "x86_64" ]]; then
	ARCH="64"
else
	ARCH="32"
fi

wget https://marketplace.yatta.de/update/profiles/yatta-eclipse-launcher-linux-$ARCH.jar -O yatta-eclipse-launcher.jar || exit 1
chmod a+x yatta-eclipse-launcher.jar
install -Dm644 "$(dirname "$0")/eclipse.svg" /usr/share/icons/hicolor/scalable/apps/yatta-eclipse-launcher.svg
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat > /usr/share/applications/yatta-eclipse-launcher.desktop <<EOF
[Desktop Entry]
Name=Yatta Eclipse Launcher
Type=Application
Exec=java -jar /opt/yatta-eclipse-launcher.jar
Icon=yatta-eclipse-launcher
Categories=Development;IDE;
Terminal=false
EOF

# last: the status check takes the jar as installed
cp yatta-eclipse-launcher.jar /opt/yatta-eclipse-launcher.jar || exit 1

#!/bin/bash
set -e

# Upstream ships no rpm, only an AppImage. It is unsigned: trust rests on https to GitHub.
# Extracted, so no FUSE is needed.
[ "$(uname -m)" = x86_64 ] || { echo "Photoflare is x86_64 only"; exit 1; }

# The bundled Qt needs libxcb-cursor from the system
dnf -y install xcb-util-cursor

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"

url=$(curl -fsSL -o /dev/null -w '%{url_effective}' https://github.com/PhotoFlare/photoflare/releases/latest)
tag=${url##*/}
curl -fL -o photoflare.AppImage "https://github.com/PhotoFlare/photoflare/releases/download/$tag/PhotoFlare-$tag-x86_64.AppImage"
chmod +x photoflare.AppImage
./photoflare.AppImage --appimage-extract > /dev/null
chmod -R a+rX squashfs-root

rm -rf /opt/photoflare
mv squashfs-root /opt/photoflare
restorecon -R /opt/photoflare || true
mkdir -p /usr/local/bin /usr/local/share/applications /usr/local/share/icons/hicolor/scalable/apps
ln -sf /opt/photoflare/AppRun /usr/local/bin/photoflare
cp /opt/photoflare/usr/share/applications/photoflare.desktop /usr/local/share/applications/
cp /opt/photoflare/usr/share/icons/hicolor/scalable/apps/photoflare.svg /usr/local/share/icons/hicolor/scalable/apps/

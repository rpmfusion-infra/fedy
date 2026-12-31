#!/bin/bash

# The vendor's RPM repository (docs.devin.ai/desktop/install) returns 404,
# so use the official tarball and verify it against the update API checksum.
set -e

JSON=$(curl -fsSL https://windsurf-stable.codeium.com/api/update/linux-x64/stable/latest)
URL=$(grep -oP '"url":"\Khttps://windsurf-stable\.codeiumdata\.com/[^"]+' <<<"$JSON")
SHA=$(grep -oP '"sha256hash":"\K[0-9a-f]+' <<<"$JSON")

TMP=$(mktemp -d /var/tmp/fedy-devin.XXXXXX)
trap 'rm -rf "$TMP"' EXIT
curl -fL -o "$TMP/devin.tar.gz" "$URL"
echo "$SHA  $TMP/devin.tar.gz" | sha256sum -c -
mkdir "$TMP/app"
tar --no-same-owner -xzf "$TMP/devin.tar.gz" -C "$TMP/app" --strip-components=1
test -x "$TMP/app/bin/devin-desktop"

# Windsurf is now Devin Desktop; drop the dead repository and old packages.
rm -f /etc/yum.repos.d/windsurf.repo
for pkg in windsurf devin-desktop; do
	if rpm -q "$pkg" >/dev/null; then dnf remove -y "$pkg"; fi
done

rm -rf /opt/devin-desktop
mv "$TMP/app" /opt/devin-desktop
chmod 755 /opt/devin-desktop
chmod 4755 /opt/devin-desktop/chrome-sandbox
ln -sf /opt/devin-desktop/bin/devin-desktop /usr/bin/devin-desktop

cat > /usr/share/applications/devin-desktop.desktop <<'DESKTOP'
[Desktop Entry]
Name=Devin Desktop
Comment=AI code editor, formerly Windsurf
Type=Application
Exec=devin-desktop %F
Icon=/opt/devin-desktop/resources/app/resources/linux/code.png
Categories=Development;IDE;
Terminal=false
DESKTOP

#!/bin/bash

URL="https://download.mozilla.org/?product=firefox-devedition-latest-ssl&os=linux64&lang=en-US"
DIR="/opt/firefox-developer"

TMP=$(mktemp -d /var/tmp/fedy-firefox.XXXXXX) || exit 1
trap 'rm -rf "$TMP"' EXIT

wget "$URL" -O "$TMP/firefox.tar" || exit 1
tar xf "$TMP/firefox.tar" -C "$TMP" || exit 1
rm -rf "$DIR"
mv "$TMP/firefox" "$DIR" || exit 1

user=$(logname)
[[ -n $user ]] && chown -R $user $DIR
ln -sf "$DIR/firefox" "/usr/bin/firefox-developer"

xdg-icon-resource install --novendor --size 128 "/opt/firefox-developer/browser/chrome/icons/default/default128.png" "firefox-developer"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat > /usr/local/share/applications/firefox-developer.desktop <<EOL
[Desktop Entry]
Version=1.0
Encoding=UTF-8
Name=Firefox Developer Edition
Comment=Firefox Developer Edition
Exec=/usr/bin/firefox-developer
Icon=firefox-developer
Type=Application
StartupNotify=true
Keywords=firefox;dev;browser
Categories=Internet
EOL

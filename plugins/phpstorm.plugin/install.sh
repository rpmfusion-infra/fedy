#!/bin/bash

CACHEDIR="/var/cache/fedy/phpstorm";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

URL=$(wget "https://data.services.jetbrains.com/products/releases?code=PS&latest=true" -O -| grep -o "https://download.jetbrains.com/webide/PhpStorm-[0-9.]*.tar.gz" | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

# Unpack aside: only Fedy's own directory is replaced, and only by a complete download
UNPACK=$(mktemp -d /opt/.phpstorm.XXXXXX) || exit 1
tar --no-same-owner -xzf "$FILE" -C "$UNPACK" --strip-components=1 || { rm -rf "$UNPACK" "$FILE"; exit 1; }
chmod 755 "$UNPACK"
rm -rf "/opt/PhpStorm" && mv "$UNPACK" "/opt/PhpStorm" || exit 1
ln -sf "/opt/PhpStorm/bin/phpstorm.sh" "/usr/bin/phpstorm"

xdg-icon-resource install --novendor --size 256 "/opt/PhpStorm/bin/phpstorm.png" "phpstorm"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/phpstorm.desktop
[Desktop Entry]
Name=PhpStorm
Type=Application
Icon=phpstorm
Exec=phpstorm
Comment=The Most Intelligent PHP IDE
Categories=Development;IDE;
Keywords=Idea;PHP;Web;Jetbrains;IDE;
StartupNotify=true
Terminal=false
StartupWMClass=jetbrains-phpstorm
EOF

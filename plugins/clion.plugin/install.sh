#!/bin/bash

CACHEDIR="/var/cache/fedy/clion";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

URL=$(wget "https://data.services.jetbrains.com/products/releases?code=CL&latest=true" -O - | grep -o "https://download.jetbrains.com/cpp/CLion-[0-9.]*.tar.gz" | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"
[[ -f "$FILE" ]] || exit 1

# Unpack aside: a failed download must not look installed
UNPACK=$(mktemp -d /opt/.clion.XXXXXX) || exit 1
tar --no-same-owner -xzf "$FILE" -C "$UNPACK" --strip-components=1 || { rm -rf "$UNPACK" "$FILE"; exit 1; }
chmod 755 "$UNPACK"
rm -rf "/opt/clion" && mv "$UNPACK" "/opt/clion" || exit 1
ln -sf "/opt/clion/bin/clion.sh" "/usr/bin/clion"

# xdg-icon-resource takes no SVG
install -Dm644 /opt/clion/bin/clion.svg /usr/share/icons/hicolor/scalable/apps/clion.svg
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/clion.desktop
[Desktop Entry]
Name=CLion
Icon=clion
Comment=This powerful IDE helps you develop in C and C++ on Linux
Exec=clion
Terminal=false
Type=Application
StartupNotify=true
Categories=IDE;Development;
Keywords=Jetbrains;C;C++;IDE;
EOF

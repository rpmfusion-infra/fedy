#!/bin/bash

CACHEDIR="/var/cache/fedy/rubymine";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

URL=$(wget "https://data.services.jetbrains.com/products/releases?code=RM&latest=true" -O - | grep -o "https://download.jetbrains.com/ruby/RubyMine-[0-9.]*.tar.gz" | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

# Unpack aside: only Fedy's own directory is replaced, and only by a complete download
UNPACK=$(mktemp -d /opt/.rubymine.XXXXXX) || exit 1
tar --no-same-owner -xzf "$FILE" -C "$UNPACK" --strip-components=1 || { rm -rf "$UNPACK" "$FILE"; exit 1; }
chmod 755 "$UNPACK"
rm -rf "/opt/RubyMine" && mv "$UNPACK" "/opt/RubyMine" || exit 1
ln -sf "/opt/RubyMine/bin/rubymine.sh" "/usr/bin/rubymine"

xdg-icon-resource install --novendor --size 32 "/opt/RubyMine/bin/rubymine.png" "rubymine"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/rubymine.desktop
[Desktop Entry]
Name=RubyMine
Type=Application
Icon=rubymine
Exec=rubymine
Comment=The Most Intelligent Ruby and Rails IDE
Categories=Development;IDE;
Keywords=Idea;Ruby;Rails;Jetbrains;IDE;
StartupNotify=true
Terminal=false
StartupWMClass=jetbrains-rubymine
EOF

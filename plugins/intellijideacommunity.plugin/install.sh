#!/bin/bash

CACHEDIR="/var/cache/fedy/intellij-idea-community";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

# latest=true returns the unified IDE; 2025.2 is the last Community line
URL=$(wget "https://data.services.jetbrains.com/products/releases?code=IIC&type=release" -O -| grep -o "https://download.jetbrains.com/idea/ideaIC-[0-9.]*.tar.gz" | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

rm -rf "/opt/intellij-idea-community"
mkdir -p "/opt/intellij-idea-community"
tar --no-same-owner -xzf "$FILE" -C "/opt/intellij-idea-community" --strip-components=1 || { rm -rf "/opt/intellij-idea-community" "$FILE"; exit 1; }

ln -sf "/opt/intellij-idea-community/bin/idea.sh" "/usr/bin/ideaIC"
ln -sf "/etc/pki/java/cacerts" "/opt/intellij-idea-community/jbr/lib/security/cacerts"

xdg-icon-resource install --novendor --size 128 "/opt/intellij-idea-community/bin/idea.png" "intellij-idea-ce"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/intellij-idea-community.desktop
[Desktop Entry]
Name=IntelliJ IDEA Community Edition
Type=Application
Icon=intellij-idea-ce
Exec=ideaIC
Comment=The Most Intelligent Java IDE
Categories=Development;IDE;
Keywords=Idea;Java;IDE;
StartupNotify=true
Terminal=false
StartupWMClass=jetbrains-idea
EOF

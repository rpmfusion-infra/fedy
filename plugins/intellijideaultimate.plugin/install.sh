#!/bin/bash

CACHEDIR="/var/cache/fedy/intellij-idea-ultimate";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

URL=$(wget "https://data.services.jetbrains.com/products/releases?code=IIU&latest=true" -O -| grep -o "https://download.jetbrains.com/idea/idea-[0-9.]*.tar.gz" | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

rm -rf "/opt/intellij-idea-ultimate"
mkdir -p "/opt/intellij-idea-ultimate"
tar --no-same-owner -xzf "$FILE" -C "/opt/intellij-idea-ultimate" --strip-components=1 || { rm -rf "/opt/intellij-idea-ultimate" "$FILE"; exit 1; }

ln -sf "/opt/intellij-idea-ultimate/bin/idea.sh" "/usr/bin/ideaIU"
ln -sf "/etc/pki/java/cacerts" "/opt/intellij-idea-ultimate/jbr/lib/security/cacerts"

xdg-icon-resource install --novendor --size 128 "/opt/intellij-idea-ultimate/bin/idea.png" "intellij-idea-ue"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/intellij-idea-ultimate.desktop
[Desktop Entry]
Name=IntelliJ IDEA Ultimate Edition
Type=Application
Icon=intellij-idea-ue
Exec=ideaIU
Comment=The Most Intelligent Java IDE
Categories=Development;IDE;
Keywords=Idea;Java;IDE;
StartupNotify=true
Terminal=false
StartupWMClass=jetbrains-idea
EOF

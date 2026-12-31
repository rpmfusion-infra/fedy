#!/bin/bash

PACKAGE="rcp"

CACHEDIR="/var/cache/fedy/eclipse-$PACKAGE"
INSTALLDIR="/opt/eclipse-$PACKAGE"

mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

BASEURL="https://ftp.fau.de/eclipse/technology/epp/downloads/release"
PRESENTRELEASE=$(wget $BASEURL/release.xml -O - | grep present | sed -n 's:.*<present>\(.*\)</present>.*:\1:p')
# the mirror's strings end up in root command lines
[[ $PRESENTRELEASE =~ ^20[0-9]{2}-[0-9]{2}/R$ ]] || exit 1
PRODUCT=$(wget --quiet "$BASEURL/$PRESENTRELEASE/$PACKAGE.xml" -O - | grep "<product name=" | sed 's/.*"\(.*\)"[^"]*$/\1/')
[[ $PRODUCT =~ ^eclipse-[A-Za-z0-9-]+$ ]] || exit 1

if [[ $(uname -m) == 'x86_64' ]]; then
	URL=$BASEURL/$PRESENTRELEASE/$PRODUCT-linux-gtk-x86_64.tar.gz
else
	URL=$BASEURL/$PRESENTRELEASE/$PRODUCT-linux-gtk.tar.gz
fi

FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

# the checksum comes from eclipse.org, not from the mirror that served the tarball
SUM=$(wget -qO - "https://download.eclipse.org${URL#https://ftp.fau.de/eclipse}.sha512") || exit 1
sha512sum -c - <<<"$SUM" || { rm -f "$FILE"; exit 1; }
rm -rf $INSTALLDIR
mkdir -p $INSTALLDIR
tar --no-same-owner -zxf "$FILE" -C $INSTALLDIR --strip-components=1 || { rm -rf $INSTALLDIR "$FILE"; exit 1; }

ln -sf "$INSTALLDIR/eclipse" "/usr/bin/eclipse-$PACKAGE"

xdg-icon-resource install --novendor --size 256 "$INSTALLDIR/icon.xpm" "eclipse"
gtk-update-icon-cache -f -t /usr/share/icons/hicolor

cat <<EOF | tee /usr/share/applications/eclipse-$PACKAGE.desktop
[Desktop Entry]
Encoding=UTF-8
Name=Eclipse PDE/RCP/RAP
Comment=Eclipse for RCP and RAP Developers
Exec=eclipse-$PACKAGE
Icon=eclipse
Terminal=false
Type=Application
Categories=GNOME;Application;Development;IDE;
StartupNotify=true
StartupWMClass=Eclipse
EOF

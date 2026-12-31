#!/bin/bash

if [[ "$(uname -m)" = "x86_64" ]]; then
	ARCH="x64"
else
	ARCH="i386"
fi

CACHEDIR="/var/cache/fedy/resilio-syn";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

URL=https://download-cdn.resilio.com/stable/linux/$ARCH/0/resilio-sync_$ARCH.tar.gz
FILE=${URL##*/}

wget "$URL" -O "$FILE" || exit 1

if [[ ! -f "$FILE" ]]; then
	exit 1
fi

mkdir -p /opt/rslsync
tar --no-same-owner -xzf "$FILE" -C "/opt/rslsync" || { rm -f "$FILE"; exit 1; }

ln -sf "/opt/rslsync/rslsync" "/usr/bin/rslsync"

#!/bin/bash
set -e

CACHEDIR="/var/cache/fedy/smartgit-generic";
mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

# the tarball bundles its own Java runtime and git
URL=$(wget "https://www.smartgit.dev/download/" -O - | grep -o 'https://download\.smartgit\.dev/smartgit/smartgit-[0-9_]*-linux-amd64\.tar\.gz' | head -n 1)
FILE=${URL##*/}

wget -c "$URL" -O "$FILE"

tar --no-same-owner -xzf "$FILE" -C "/opt/" || { rm -f "$FILE"; exit 1; }

ln -sf "/opt/smartgit/bin/smartgit.sh" "/usr/bin/smartgit"
/opt/smartgit/bin/add-menuitem.sh

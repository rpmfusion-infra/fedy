#!/bin/bash

# status is also true for the resilio-sync package, which only dnf removes
[ -d /opt/rslsync ] || { echo "Remove the resilio-sync package with dnf." >&2; exit 1; }

pkill rslsync

rm -fr "/opt/rslsync"
# The resilio-sync package ships its own /usr/bin/rslsync
[ "$(readlink /usr/bin/rslsync)" != /opt/rslsync/rslsync ] || rm -f /usr/bin/rslsync

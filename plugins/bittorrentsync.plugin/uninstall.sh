#!/bin/bash

pkill rslsync

rm -fr "/opt/rslsync"
# The resilio-sync package ships its own /usr/bin/rslsync
[ "$(readlink /usr/bin/rslsync)" != /opt/rslsync/rslsync ] || rm -f /usr/bin/rslsync

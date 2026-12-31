#!/bin/bash

# Older installs belong to another user: never run their files as root
[ "$(stat -c %u /opt/smartgit/bin/remove-menuitem.sh 2>/dev/null)" = 0 ] && /opt/smartgit/bin/remove-menuitem.sh

rm -f "/usr/bin/smartgit"
rm -rf "/opt/smartgit"

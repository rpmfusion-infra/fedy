#!/bin/sh

mode=$(cat /var/lib/fedy/selinux-previous 2>/dev/null)
[ "$mode" = disabled ] || mode=enforcing
sed -i "s/^SELINUX=.*$/SELINUX=$mode/" /etc/selinux/config && rm -f /var/lib/fedy/selinux-previous

#!/bin/sh

mkdir -p /var/lib/fedy
sed -n 's/^SELINUX=//p' /etc/selinux/config > /var/lib/fedy/selinux-previous
sed -i 's/^SELINUX=.*$/SELINUX=permissive/' /etc/selinux/config

#!/bin/bash

# Left by earlier versions of Fedy
rm -f /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:opuk:pamixer.repo
dnf remove pamixer -y

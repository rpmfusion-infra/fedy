#!/bin/bash

# Left by earlier versions of Fedy
rm -f /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:alebastr:waybar.repo
dnf remove -y waybar

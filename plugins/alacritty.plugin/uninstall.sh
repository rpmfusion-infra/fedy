#!/bin/bash

# Left by earlier versions of Fedy
rm -f /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:atim:alacritty.repo
dnf remove -y alacritty 

#!/bin/bash

# Left by earlier versions of Fedy
rm -f /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:dirkdavidis:papirus-icon-theme.repo
dnf -y remove papirus-icon-theme

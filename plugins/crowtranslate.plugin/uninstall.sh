#!/bin/bash

# Left by earlier versions of Fedy
rm -f /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:carlis:crow-translate.repo
dnf remove crow-translate -y

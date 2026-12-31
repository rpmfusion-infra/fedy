#!/bin/bash

dnf -y remove vivaldi-stable || exit 1

# The package writes its repository and keeps it. A reinstall only adds it
# again without the defaults file
rm -f /etc/default/vivaldi
# Other channels of the browser use the same repository
rpm -qa 'vivaldi-*' | grep -q . || rm -f /etc/yum.repos.d/vivaldi.repo

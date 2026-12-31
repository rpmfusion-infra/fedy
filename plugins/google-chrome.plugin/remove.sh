#!/bin/bash

dnf -y remove google-chrome-stable || exit 1

# The package writes its repository and keeps it. A reinstall only adds it
# again without the defaults file
rm -f /etc/default/google-chrome
# Other channels of the browser use the same repository
rpm -qa 'google-chrome-*' | grep -q . || rm -f /etc/yum.repos.d/google-chrome.repo

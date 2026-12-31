#!/bin/bash

dnf -y remove google-chrome-stable || exit 1

# The package writes its repository and keeps it. A reinstall only adds it
# again without the defaults file. Files of other packages stay
rpm -qf /etc/default/google-chrome &>/dev/null || rm -f /etc/default/google-chrome
# Other channels of the browser use the same repository
if ! rpm -qa 'google-chrome-*' | grep -q .; then
    rpm -qf /etc/yum.repos.d/google-chrome.repo &>/dev/null || rm -f /etc/yum.repos.d/google-chrome.repo
    # Undo the enabling of install.sh, unless third-party repositories are on
    if [ -f /usr/share/dnf5/repos.d/google-chrome.repo ] && ! fedora-third-party query --quiet &>/dev/null; then
        dnf config-manager unsetopt google-chrome.enabled
    fi
fi

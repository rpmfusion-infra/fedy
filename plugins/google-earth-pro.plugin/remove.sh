#!/bin/bash

dnf -y remove google-earth-pro-stable || exit 1

# The package writes its repository and keeps it. A reinstall only adds it
# again without the defaults file
rm -f /etc/default/google-earth-pro
rm -f /etc/yum.repos.d/google-earth-pro.repo

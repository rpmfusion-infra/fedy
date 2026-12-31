#!/bin/bash

dnf -y remove google-webdesigner || exit 1

# The package's cron job writes its repository and nothing removes it
rm -f /etc/default/google-webdesigner
rm -f /etc/yum.repos.d/google-webdesigner.repo

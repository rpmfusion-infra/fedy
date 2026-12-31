#!/bin/bash

dnf -y remove opera-stable || exit 1
rm -f /etc/yum.repos.d/opera.repo

#!/bin/bash

dnf -y remove librewolf || exit 1
rm -f /etc/yum.repos.d/librewolf.repo

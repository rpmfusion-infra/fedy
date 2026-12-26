#!/bin/bash

dnf -y remove slack || exit 1
rm -f /etc/yum.repos.d/slack.repo

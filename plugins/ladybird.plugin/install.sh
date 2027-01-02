#!/bin/bash

# https://ladybird.org/download/#linux-rpm
curl -fsSL -o /etc/yum.repos.d/ladybird.repo https://rpm.ladybird.org/ladybird.repo || exit 1
dnf -y install ladybird || { rm -f /etc/yum.repos.d/ladybird.repo; exit 1; }

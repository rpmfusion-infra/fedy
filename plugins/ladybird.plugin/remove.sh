#!/bin/bash

dnf -y remove ladybird || exit 1
rm -f /etc/yum.repos.d/ladybird.repo

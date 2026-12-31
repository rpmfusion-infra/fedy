#!/bin/sh

# Fedora offers the official build; an installed community build must stay removable
rpm --quiet --query claude-desktop-unofficial || [ -n "$(rpm -E '%{?rhel}')" ]

#!/bin/sh

# An install from another source counts as not installed, so it can be replaced
rpm -q --qf '%{VENDOR}\n' element-desktop | grep -qxF 'Fedora Copr - user maltekiefer'

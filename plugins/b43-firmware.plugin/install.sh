#!/bin/bash

dnf install -y rpmfusion-nonfree-release-tainted || exit 1
dnf install -y b43-firmware b43-tools

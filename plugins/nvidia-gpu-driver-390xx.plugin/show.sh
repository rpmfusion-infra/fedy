#!/bin/sh

# Akmods cannot build for Oracle Linux's UEK kernel; an installed copy must stay removable
rpm --quiet --query xorg-x11-drv-nvidia-390xx || ! uname -r | grep -q uek

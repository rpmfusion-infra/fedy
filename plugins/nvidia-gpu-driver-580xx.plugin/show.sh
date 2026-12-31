#!/bin/sh

# On Fedora 43 580 is still the main driver; an installed copy must stay removable
# Akmods cannot build for Oracle Linux's UEK kernel
rpm --quiet --query xorg-x11-drv-nvidia-580xx || { [ "$(rpm -E %fedora)" != 43 ] && ! uname -r | grep -q uek; }

#!/bin/bash

# https://rpmfusion.org/Howto/NVIDIA

dnf copr disable kwizart/nvidia-driver-rawhide -y
if [ -f /var/lib/fedy/nvidia-latest.installed ]; then
  dnf remove -y xorg-x11-drv-nvidia kmod-nvidia\* akmod-nvidia && rm -f /var/lib/fedy/nvidia-latest.installed
else
  echo "The driver stays installed. Remove it with the NVIDIA GPU driver entry."
fi

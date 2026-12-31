#!/bin/bash

# https://rpmfusion.org/Howto/NVIDIA

if [ -f /etc/os-release ] ; then
	. /etc/os-release
fi

# NVIDIA Rawhide driver are currently only supported on f35+
if [[ ${VERSION_ID:-0} -ge 35 && ${ID} == "fedora" ]] ; then
  dnf copr enable kwizart/nvidia-driver-rawhide -y || exit 1
  # The marker means: Remove may uninstall the driver
  had=0
  rpm -q --quiet akmod-nvidia && had=1 && rm -f /var/lib/fedy/nvidia-latest.installed
  # The COPR only has the free parts; the driver comes from RPM Fusion's Rawhide repository
  dnf install -y rpmfusion-nonfree-release-rawhide || exit 1
  repo=--enablerepo=rpmfusion-nonfree-rawhide
  dnf "$repo" install -y xorg-x11-drv-nvidia akmod-nvidia || exit 1
  # An installed stable driver is not replaced by "install"
  dnf "$repo" upgrade -y 'xorg-x11-drv-nvidia*' 'akmod-nvidia*' 'nvidia-*' || exit 1
  [ "$had" = 1 ] || { mkdir -p /var/lib/fedy && touch /var/lib/fedy/nvidia-latest.installed; }
fi

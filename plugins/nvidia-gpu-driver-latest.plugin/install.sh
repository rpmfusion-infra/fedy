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
  # The COPR only has the free parts. The driver comes from RPM Fusion's NVIDIA driver
  # repository for Rawhide, which no package defines
  dnf install -y distribution-gpg-keys || exit 1
  cat > /etc/yum.repos.d/rpmfusion-nonfree-nvidia-driver-rawhide.repo <<'EOF'
[rpmfusion-nonfree-nvidia-driver-rawhide]
name=RPM Fusion for Fedora Rawhide - Nonfree - NVIDIA Driver
metalink=https://mirrors.rpmfusion.org/metalink?repo=nonfree-fedora-nvidia-driver-rawhide&arch=$basearch
enabled=0
type=rpm-md
gpgcheck=1
repo_gpgcheck=0
gpgkey=file:///usr/share/distribution-gpg-keys/rpmfusion/RPM-GPG-KEY-rpmfusion-nonfree-fedora-rawhide
skip_if_unavailable=False
EOF
  repo=--enablerepo=rpmfusion-nonfree-nvidia-driver-rawhide
  dnf "$repo" install -y xorg-x11-drv-nvidia akmod-nvidia || exit 1
  # An installed stable driver is not replaced by "install"
  dnf "$repo" upgrade -y 'xorg-x11-drv-nvidia*' 'akmod-nvidia*' 'nvidia-*' || exit 1
  [ "$had" = 1 ] || { mkdir -p /var/lib/fedy && touch /var/lib/fedy/nvidia-latest.installed; }
fi

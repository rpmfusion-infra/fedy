#!/bin/bash

if [ -f /var/lib/fedy/intel-media-driver.swapped ]; then
  dnf swap -y intel-media-driver libva-intel-media-driver || exit 1
  rm -f /var/lib/fedy/intel-media-driver.swapped
else
  dnf remove -y intel-media-driver
fi

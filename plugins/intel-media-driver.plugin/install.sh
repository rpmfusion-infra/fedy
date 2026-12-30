#!/bin/bash


rpm -q --quiet libva-intel-media-driver
libva_intel_media_driver_test=$?

if [ $libva_intel_media_driver_test == 0 ] ; then
  dnf swap -y libva-intel-media-driver intel-media-driver || exit 1
  mkdir -p /var/lib/fedy && touch /var/lib/fedy/intel-media-driver.swapped
else
  dnf install -y intel-media-driver
fi


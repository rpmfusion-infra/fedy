#!/bin/bash

if [ -f /etc/os-release ] ; then
 . /etc/os-release
fi

rpm -q --quiet ffmpeg-libs
ffmpeg_libs_test=$?

if [ x$ffmpeg_libs_test == x0 ] ; then
  if [ ${ID} == "fedora" ] || [ "${VERSION_ID%%.*}" -ge 9 ]; then
    dnf -y swap ffmpeg-libs libavcodec-free --allowerasing || exit 1
  fi
fi

# Install leaves both, the swap above removes only the first
if rpm -q --quiet libavcodec-freeworld; then
  dnf -y swap libavcodec-freeworld libavcodec-free --allowerasing || exit 1
fi

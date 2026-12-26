#!/bin/bash

# Where the module is gone, the swap would replace pipewire-pulseaudio through an obsoletes package
[ -n "$(dnf -q repoquery pulseaudio-module-bluetooth-freeworld)" ] || exit 1

dnf -y swap pulseaudio-module-bluetooth pulseaudio-module-bluetooth-freeworld

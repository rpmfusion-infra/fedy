#!/bin/sh

# On Fedora 43 580 is still the main driver; an installed copy must stay removable
rpm --quiet --query xorg-x11-drv-nvidia-580xx || [ "$(rpm -E %fedora)" != 43 ]

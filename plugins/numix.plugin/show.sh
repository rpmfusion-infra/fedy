#!/bin/sh

# numix packages are orphaned and missing from Fedora 45; installed ones must stay removable
rpm --quiet --query numix-icon-theme numix-icon-theme-circle numix-gtk-theme || [ "$(rpm -E %fedora)" -lt 45 ]

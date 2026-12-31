#!/bin/sh

# RPM Fusion for EL has only legacy drivers; an installed one must stay removable
rpm --quiet --query xorg-x11-drv-nvidia || [ -z "$(rpm -E '%{?rhel}')" ]

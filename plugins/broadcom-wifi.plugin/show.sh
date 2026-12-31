#!/bin/sh

# Akmods cannot build for Oracle Linux's UEK kernel; an installed copy must stay removable
rpm --quiet --query broadcom-wl || ! uname -r | grep -q uek

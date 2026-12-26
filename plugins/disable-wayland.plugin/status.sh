#!/bin/bash

grep -qE "^WaylandEnable=false" /etc/gdm/custom.conf 2>/dev/null

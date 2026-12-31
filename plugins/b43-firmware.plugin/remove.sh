#!/bin/bash

# Earlier versions removed the free firmware on install; restore it first
dnf install -y b43-openfwwf || exit 1
dnf remove -y b43-firmware

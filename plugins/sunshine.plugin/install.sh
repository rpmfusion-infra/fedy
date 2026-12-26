#!/bin/bash

# https://docs.lizardbyte.dev/projects/sunshine
dnf -y copr enable lizardbyte/stable || exit 1
dnf -y install Sunshine

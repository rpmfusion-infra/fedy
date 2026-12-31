#!/bin/bash

dnf -y remove wezterm || exit 1

dnf -y copr remove wezfurlong/wezterm-nightly || :

#!/bin/bash

dnf -y copr enable maltekiefer/fedora-extras || exit 1
dnf -y install coffer

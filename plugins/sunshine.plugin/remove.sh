#!/bin/bash

dnf -y remove Sunshine || exit 1
dnf -y copr remove lizardbyte/stable || :

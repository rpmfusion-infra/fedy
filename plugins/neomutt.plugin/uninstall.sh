#!/bin/bash

dnf -y remove neomutt || exit 1
dnf -y copr remove flatcap/neomutt

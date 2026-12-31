#!/bin/bash

dnf -y remove nushell || exit 1
dnf copr remove atim/nushell -y || :

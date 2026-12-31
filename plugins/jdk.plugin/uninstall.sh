#!/bin/bash

# the package scriptlets remove the alternatives entries
# Only the versions Fedy installs or installed, see install.sh
dnf -y remove $(rpm --query --all 'jdk-25' 'jdk-1.8' 'jdk1.8*')

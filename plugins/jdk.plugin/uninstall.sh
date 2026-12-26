#!/bin/bash

# the package scriptlets remove the alternatives entries
dnf -y remove $(rpm --query --all 'jdk-[0-9]*' 'jdk1.8*')

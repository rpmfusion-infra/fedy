#!/bin/bash

# the package scriptlets remove the alternatives entries
dnf -y remove $(rpm --query --all 'jre-1.8' 'jre1.8*')

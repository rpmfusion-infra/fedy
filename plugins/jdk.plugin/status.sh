#!/bin/bash

# Only the versions Fedy installs or installed, see install.sh
[[ $(rpm --query --all 'jdk-25' 'jdk-1.8' 'jdk1.8*') ]]

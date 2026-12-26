#!/bin/bash

grep -qs '^enabled=1' /etc/yum.repos.d/_copr:copr.fedorainfracloud.org:kwizart:nvidia-driver-rawhide.repo && rpm -q --quiet akmod-nvidia

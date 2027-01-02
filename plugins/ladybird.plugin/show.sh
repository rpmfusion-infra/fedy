#!/bin/sh

# The package needs the glibc of Fedora 44; an installed copy must stay removable
rpm --quiet --query ladybird || [ "$(rpm -E %fedora)" -ge 44 ]

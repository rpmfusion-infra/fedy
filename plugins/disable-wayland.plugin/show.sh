#!/bin/sh

# The setting has no effect from Fedora 44 and EL 10 on; EL has no %fedora number
[ "$(rpm -E '%{?rhel}')" = 9 ] || [ "$(rpm -E %fedora)" -lt 44 ] 2>/dev/null

#!/bin/sh

# The AppImage needs a newer glibc than EL 9 has; an installed copy must stay removable
test -x /opt/photoflare/AppRun || [ "$(rpm -E '%{?rhel}')" != 9 ]

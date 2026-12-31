#!/bin/sh

# EL 9's rpm cannot import Warp's key; an installed copy must stay removable
rpm --quiet --query warp-terminal || [ "$(rpm -E '%{?rhel}')" != 9 ]

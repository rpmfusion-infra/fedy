#!/bin/sh

# az does not run on EL 10; an installed copy must stay removable
rpm --quiet --query azure-cli || [ "$(rpm -E '%{?rhel}')" != 10 ]

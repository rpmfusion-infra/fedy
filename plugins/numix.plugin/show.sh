#!/bin/sh

# numix packages are orphaned and missing from Fedora 45
[ "$(rpm -E %fedora)" -lt 45 ]

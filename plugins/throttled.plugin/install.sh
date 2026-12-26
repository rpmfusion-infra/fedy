#!/bin/bash
set -e

# shortcut: pinned upstream release (the RPM is unsigned, so check its hash); bump version and hash for a new one
rpm=$(mktemp --suffix=.rpm)
trap 'rm -f "$rpm"' EXIT
curl -fsSL -o "$rpm" https://github.com/erpalma/throttled/releases/download/v0.14/throttled-0.14-1.noarch.rpm
echo "72a7400c656036ac298b862934184efadc48463e42c89f0b83ca332ad48994f5  $rpm" | sha256sum -c -
dnf install -y "$rpm"

systemctl enable throttled
systemctl start throttled

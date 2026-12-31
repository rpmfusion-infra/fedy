#!/bin/bash
set -e
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL -o "$tmp/src.tar.gz" https://github.com/vinceliuice/Qogir-theme/archive/refs/tags/2025-08-17.tar.gz
echo "cc7a1a6f7449571251bbfd338e3e671254ba93bee41c5b997bf5a6626faaae8f  $tmp/src.tar.gz" | sha256sum -c -
tar --no-same-owner -xzf "$tmp/src.tar.gz" -C "$tmp"
bash "$tmp/Qogir-theme-2025-08-17/install.sh"
test -f /usr/share/themes/Qogir/index.theme

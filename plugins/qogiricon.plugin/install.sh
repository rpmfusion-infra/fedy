#!/bin/bash
set -e
dnf install -y gtk-update-icon-cache
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL -o "$tmp/src.tar.gz" https://github.com/vinceliuice/Qogir-icon-theme/archive/refs/tags/2025-02-15.tar.gz
echo "b0d07cad5601e0341a53a62df0ed111823b75fc38741d435486620a59fb239ee  $tmp/src.tar.gz" | sha256sum -c -
tar --no-same-owner -xzf "$tmp/src.tar.gz" -C "$tmp"
bash "$tmp/Qogir-icon-theme-2025-02-15/install.sh"
test -f /usr/share/icons/Qogir/index.theme

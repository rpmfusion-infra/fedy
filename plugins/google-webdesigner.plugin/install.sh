#!/bin/bash
set -e

URL="https://dl.google.com/linux/direct/google-webdesigner_current_$(uname -m).rpm"

rpm --import https://dl.google.com/linux/linux_signing_key.pub

if dnf -q repoquery --whatprovides lsb | grep -q .; then
	exec dnf -y install "$URL"
fi

# Fedora 45 has no package providing lsb, which Google's rpm still requires:
# install what Fedora has (the rest is lsb and libraries bundled in the rpm), then skip
# the dependency check. rpm still verifies the signature.
DIR=$(mktemp -d)
trap 'rm -rf "$DIR"' EXIT
curl -fsSL -o "$DIR/webdesigner.rpm" "$URL"
rpm -qpR "$DIR/webdesigner.rpm" | xargs -d '\n' dnf -y install --skip-unavailable
rpm -U --nodeps "$DIR/webdesigner.rpm"

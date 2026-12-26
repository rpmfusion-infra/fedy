#!/bin/bash
set -e

case "$(uname -m)" in
    x86_64) ARCH="x64" ;;
    aarch64) ARCH="aarch64" ;;
    *) echo "Oracle JDK is not available for $(uname -m)" >&2; exit 1 ;;
esac

CACHEDIR="/var/cache/fedy/jdk"
URL="https://download.oracle.com/java/25/latest/jdk-25_linux-${ARCH}_bin.rpm"

mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

curl -fL -o jdk.rpm "$URL"
# Oracle publishes no key for the RPM signature; verify the published checksum instead
SUM=$(curl -fsSL "$URL.sha256")
echo "$SUM  jdk.rpm" | sha256sum -c -

dnf -y install ./jdk.rpm

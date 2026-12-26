#!/bin/bash
set -e -o pipefail

if [[ "$(uname -m)" != "x86_64" ]]; then
    echo "Oracle JRE is only available for x86_64" >&2
    exit 1
fi

CACHEDIR="/var/cache/fedy/jre"

mkdir -p "$CACHEDIR"
cd "$CACHEDIR"

# the download id changes with every Java update, so read it from the download page
# fetched first: grep -m 1 in a pipe would make curl fail with a write error
PAGE=$(curl -fsSL https://www.java.com/en/download/linux_manual.jsp)
URL=$(<<<"$PAGE" grep -m 1 'title="Download Java software for Linux x64 RPM"' |
    grep -o 'https://javadl\.oracle\.com/webapps/download/AutoDL?BundleId=[0-9a-f_]*')

# Oracle publishes neither a checksum nor a signing key for this RPM, only https protects it
curl -fL -o jre.rpm "$URL"

dnf -y install ./jre.rpm

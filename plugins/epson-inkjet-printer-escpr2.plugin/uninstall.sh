#!/bin/bash

dnf -y remove epson-inkjet-printer-escpr2 || exit 1

# Keep the COPR enabled while other packages from it are still installed
if ! rpm -qa --qf '%{VENDOR}\n' | grep -qxF 'Fedora Copr - user maltekiefer'; then
  # Not enabled on Enterprise Linux, where the driver comes from EPEL
  dnf copr remove maltekiefer/fedora-extras -y || :
fi

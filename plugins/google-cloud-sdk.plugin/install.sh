#!/bin/bash

# https://cloud.google.com/sdk/docs/quickstart-redhat-centos

# EL 10 rejects the signature of the old key
if [ "$(rpm -E '%{?rhel}')" = 10 ]; then
  el=el10 key=rpm-package-key-v10.gpg
else
  el=el9 key=rpm-package-key.gpg
fi

cat > /etc/yum.repos.d/google-cloud-sdk.repo << EOM
[google-cloud-cli]
name=Google Cloud CLI
baseurl=https://packages.cloud.google.com/yum/repos/cloud-sdk-$el-\$basearch
enabled=1
gpgcheck=1
repo_gpgcheck=0
gpgkey=https://packages.cloud.google.com/yum/doc/$key
EOM

# The package is google-cloud-cli; "google-cloud-sdk" is only a Provides, which dnf remove ignores
dnf install -y google-cloud-cli

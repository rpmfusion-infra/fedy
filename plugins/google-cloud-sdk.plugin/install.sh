#!/bin/bash

# https://cloud.google.com/sdk/docs/quickstart-redhat-centos

cat > /etc/yum.repos.d/google-cloud-sdk.repo << EOM
[google-cloud-cli]
name=Google Cloud CLI
baseurl=https://packages.cloud.google.com/yum/repos/cloud-sdk-el9-\$basearch
enabled=1
gpgcheck=1
repo_gpgcheck=0
gpgkey=https://packages.cloud.google.com/yum/doc/rpm-package-key.gpg
EOM

# The package is google-cloud-cli; "google-cloud-sdk" is only a Provides, which dnf remove ignores
dnf install -y google-cloud-cli

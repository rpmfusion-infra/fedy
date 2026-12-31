#!/bin/bash

# https://cloud.google.com/sdk/docs/quickstart-redhat-centos

dnf remove -y google-cloud-cli || exit 1

if [ -f /etc/yum.repos.d/google-cloud-sdk.repo ] ; then
  rm -f /etc/yum.repos.d/google-cloud-sdk.repo
fi

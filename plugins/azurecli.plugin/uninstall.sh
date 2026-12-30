#!/bin/bash

dnf -y remove azure-cli || exit 1
rm -f /etc/yum.repos.d/azurecli.repo

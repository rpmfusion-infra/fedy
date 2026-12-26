#!/bin/bash

dnf -y install syncthing || exit 1

systemctl --user --global disable syncthing.service

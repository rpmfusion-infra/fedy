#!/bin/bash

# https://rpmfusion.org/Howto/CUDA

arch=$(uname -m)
cuda_arch=${arch}

# Architectural tweaks
if [ ${arch} == aarch64 ] ; then
  cuda_arch=sbsa
fi

dnf install -y https://developer.download.nvidia.com/compute/machine-learning/repos/rhel8/${cuda_arch}/nvidia-machine-learning-repo-rhel8-1.0.0-1.${arch}.rpm || exit 1

# The repository file names plain HTTP, also for the signing key
sed -i 's,http://,https://,g' /etc/yum.repos.d/nvidia-machine-learning.repo

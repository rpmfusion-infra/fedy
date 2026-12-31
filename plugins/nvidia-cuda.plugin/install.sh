#!/bin/bash

# https://rpmfusion.org/Howto/CUDA

# Deprecated repositories
if [ -f /etc/yum.repos.d/fedora-cuda.repo ] ; then
  rm -f /etc/yum.repos.d/fedora-cuda.repo
fi

 . /etc/os-release

cuda_arch=$(uname -m)

# Architectural tweaks
if [ ${cuda_arch} == aarch64 ] ; then
  cuda_arch=sbsa
fi

if [ ${cuda_arch} != x86_64 ] && [ ${ID} == fedora ] ; then
  # Lie on distro origin to install nvidia provided repository for el
  ID=el
  if [ ${cuda_arch} == sbsa ] ; then
    VERSION_ID=9
  else
  # no ppc64le support yet
    VERSION_ID=8
  fi
fi


# Older cuda repositories check removal
fedora_cuda_check_remove() {
  if [ -f /etc/yum.repos.d/cuda-fedora${1}.repo ] ; then
    rm -f /etc/yum.repos.d/cuda-fedora${1}.repo
  fi
}

rhel8_cuda_check_remove() {
  if [ -f /etc/yum.repos.d/cuda-rhel8.repo ] ; then
    rm -f /etc/yum.repos.d/cuda-rhel8.repo
  fi
}


# Distro/version install
fedora29_cuda_install() {
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora29/x86_64/cuda-fedora29.repo
  # prefer rpmfusion packaged driver on x86_64
  testexclude=$(fgrep -c "^exclude=" /etc/yum.repos.d/cuda-fedora29.repo)
  if [ ${testexclude} -eq 0 ] ; then
    echo "exclude=nvidia*,akmod-nvidia,kmod-nvidia*,dkms-nvidia" >> /etc/yum.repos.d/cuda-fedora29.repo 
  fi
}

fedora32_cuda_install() {
  fedora_cuda_check_remove 29
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora32/x86_64/cuda-fedora32.repo
  # prefer rpmfusion packaged driver on x86_64
  dnf -y module disable nvidia-driver
}

fedora33_cuda_install() {
  fedora_cuda_check_remove 29
  fedora_cuda_check_remove 32
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora33/${cuda_arch}/cuda-fedora33.repo
  # prefer rpmfusion packaged driver on x86_64
  dnf -y module disable nvidia-driver
}

fedora34_cuda_install() {
  fedora_cuda_check_remove 29
  fedora_cuda_check_remove 32
  fedora_cuda_check_remove 33
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora34/${cuda_arch}/cuda-fedora34.repo
  # prefer rpmfusion packaged driver on x86_64
  dnf -y module disable nvidia-driver
}

fedora35_cuda_install() {
  fedora_cuda_check_remove 29
  fedora_cuda_check_remove 32
  fedora_cuda_check_remove 33
  fedora_cuda_check_remove 34
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora35/${cuda_arch}/cuda-fedora35.repo
  # prefer rpmfusion packaged driver
  dnf -y module disable nvidia-driver
}

fedora36_cuda_install() {
  fedora_cuda_check_remove 29
  fedora_cuda_check_remove 32
  fedora_cuda_check_remove 33
  fedora_cuda_check_remove 34
  fedora_cuda_check_remove 35
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora36/${cuda_arch}/cuda-fedora36.repo
  # prefer rpmfusion packaged driver
  dnf -y module disable nvidia-driver
}

fedora37_cuda_install() {
  fedora_cuda_check_remove 34
  fedora_cuda_check_remove 35
  fedora_cuda_check_remove 36
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora37/${cuda_arch}/cuda-fedora37.repo
  # prefer rpmfusion packaged driver
  dnf -y module disable nvidia-driver
}

fedora39_cuda_install() {
  fedora_cuda_check_remove 36
  fedora_cuda_check_remove 37
  rhel8_cuda_check_remove
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/fedora39/${cuda_arch}/cuda-fedora39.repo
  # prefer rpmfusion packaged driver
  dnf -y module disable nvidia-driver
  dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
}

fedora41_cuda_install() {
  fedora_cuda_check_remove 39
  dnf config-manager addrepo --from-repofile=https://developer.download.nvidia.com/compute/cuda/repos/fedora41/${cuda_arch}/cuda-fedora41.repo
  # prefer rpmfusion packaged driver
  dnf -y module disable nvidia-driver
  dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
  dnf mark user xorg-x11-drv-nvidia-cuda
  dnf config-manager setopt cuda-fedora41-${cuda_arch}.exclude=nvidia-driver,nvidia-modprobe,nvidia-persistenced,nvidia-settings,nvidia-libXNVCtrl,nvidia-xconfig
}

fedora42_cuda_install() {
  fedora_cuda_check_remove 41
  dnf config-manager addrepo --from-repofile=https://developer.download.nvidia.com/compute/cuda/repos/fedora42/${cuda_arch}/cuda-fedora42.repo
  # prefer rpmfusion packaged driver
  dnf install -y xorg-x11-drv-nvidia-cuda gcc14-c++ || failed=1
  dnf mark user xorg-x11-drv-nvidia-cuda
  dnf config-manager setopt cuda-fedora42-${cuda_arch}.exclude=nvidia-driver,nvidia-modprobe,nvidia-persistenced,nvidia-settings,nvidia-libXNVCtrl,nvidia-xconfig
}

fedora43_cuda_install() {
  fedora_cuda_check_remove 42
  dnf config-manager addrepo --from-repofile=https://developer.download.nvidia.com/compute/cuda/repos/fedora43/${cuda_arch}/cuda-fedora43.repo
  # prefer rpmfusion packaged driver
  dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
  dnf mark user xorg-x11-drv-nvidia-cuda
  dnf config-manager setopt cuda-fedora43-${cuda_arch}.exclude=nvidia-driver,nvidia-modprobe,nvidia-persistenced,nvidia-settings,nvidia-libXNVCtrl,nvidia-xconfig
}

fedora44_cuda_install() {
  fedora_cuda_check_remove 43
  dnf config-manager addrepo --from-repofile=https://developer.download.nvidia.com/compute/cuda/repos/fedora44/${cuda_arch}/cuda-fedora44.repo
  # prefer rpmfusion packaged driver
  dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
  dnf mark user xorg-x11-drv-nvidia-cuda
  dnf config-manager setopt cuda-fedora44-${cuda_arch}.exclude=nvidia-driver,nvidia-modprobe,nvidia-persistenced,nvidia-settings,nvidia-libXNVCtrl,nvidia-xconfig
}

fedora45_cuda_install() {
  fedora44_cuda_install
  dnf install -y gcc15-c++ || failed=1
}


el8_cuda_install() {
  fedora_cuda_check_remove 29
  dnf config-manager --add-repo https://developer.download.nvidia.com/compute/cuda/repos/rhel8/${cuda_arch}/cuda-rhel8.repo
  if [ ${cuda_arch} != "ppc64le" ] ; then
    # prefer rpmfusion packaged driver
    dnf -y module disable nvidia-driver
  fi
}

# An installed RPM Fusion driver (580xx) is kept: nvidia-open only drives Turing and newer cards
rpmfusion_driver() {
  [ -n "$(rpm -qa 'xorg-x11-drv-nvidia*')" ]
}

# DKMS needs the headers to build the module, which nvidia-open does not pull in
nvidia_open() {
  case $(uname -r) in
    *uek*) devel=kernel-uek-devel-$(uname -r) ;;
    *) devel=kernel-devel-matched ;;
  esac
  dnf install -y "$devel" nvidia-open || failed=1
}

el9_cuda_install() {
  curl -fsSLo /etc/yum.repos.d/cuda-rhel9.repo https://developer.download.nvidia.com/compute/cuda/repos/rhel9/${cuda_arch}/cuda-rhel9.repo || exit 1
  if rpmfusion_driver; then
    dnf -y module disable nvidia-driver
    # or the disabled module also hides RPM Fusion's packages of the same names
    dnf config-manager --save --setopt='rpmfusion-nonfree*.module_hotfixes=1'
    dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
    dnf mark user xorg-x11-drv-nvidia-cuda
  else
    # earlier versions disabled the module
    dnf -y module reset nvidia-driver
    nvidia_open
  fi
}

el10_cuda_install() {
  # also drops the exclude= line of earlier installs
  curl -fsSLo /etc/yum.repos.d/cuda-rhel10.repo https://developer.download.nvidia.com/compute/cuda/repos/rhel10/${cuda_arch}/cuda-rhel10.repo || exit 1
  if rpmfusion_driver; then
    echo "exclude=nvidia-driver*,nvidia-modprobe,nvidia-persistenced,nvidia-settings,nvidia-libXNVCtrl,nvidia-xconfig" >> /etc/yum.repos.d/cuda-rhel10.repo
    dnf install -y xorg-x11-drv-nvidia-cuda || failed=1
    dnf mark user xorg-x11-drv-nvidia-cuda
  else
    nvidia_open
  fi
}

# Distro install
fedora_cuda_install(){
  case ${VERSION_ID} in
    29|30|31) fedora29_cuda_install ;;
    32) fedora32_cuda_install ;;
    33) fedora33_cuda_install ;;
    34) fedora34_cuda_install ;;
    35) fedora35_cuda_install ;;
    36) fedora36_cuda_install ;;
    37) fedora37_cuda_install ;;
    38|39|40) fedora39_cuda_install ;;
    41) fedora41_cuda_install ;;
    42) fedora42_cuda_install ;;
    43) fedora43_cuda_install ;;
    44) fedora44_cuda_install ;;
    45|46) fedora45_cuda_install ;;
    *) exit 2 ;;
  esac
}

el_cuda_install() {
  case ${VERSION_ID} in
    10*) el10_cuda_install ;;
    9*) el9_cuda_install ;;
    8*) el8_cuda_install ;;
    *) exit 2 ;;
  esac
}

# A failed step before the toolkit still fails the install
failed=

# Check Distro ID
case ${ID} in
  fedora) fedora_cuda_install ;;
  rhel|centos|el|almalinux|rocky|ol) el_cuda_install ;;
  *) exit 2 ;;
esac


dnf install -y cuda-toolkit && [ -z "$failed" ]

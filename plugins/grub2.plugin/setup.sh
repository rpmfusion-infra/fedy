#!/bin/bash

# Fedora keeps a wrapper on the ESP that grub2-mkconfig refuses to overwrite
if [[ -f /boot/grub2/grub.cfg ]]; then
    grub2-mkconfig -o /boot/grub2/grub.cfg
elif [[ -d /boot/efi/EFI/fedora ]]; then
    grub2-mkconfig -o /boot/efi/EFI/fedora/grub.cfg
else
    exit 1
fi

#!/bin/bash

# the rpm does not depend on R, which RStudio cannot start without
dnf -y install R-core "https://rstudio.org/download/latest/stable/desktop/rhel9/rstudio-latest-$(uname -m).rpm"

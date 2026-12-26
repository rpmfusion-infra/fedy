#!/bin/sh

# GitFiend is the package name of the old 0.x releases
rpm --quiet --query gitfiend || rpm --quiet --query GitFiend

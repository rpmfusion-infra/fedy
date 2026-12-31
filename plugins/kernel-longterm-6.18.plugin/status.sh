#!/bin/bash

rpm -q --qf '%{VERSION}\n' kernel-longterm-core | grep -q '^6\.18\.'

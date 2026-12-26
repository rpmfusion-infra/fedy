#!/bin/bash

rpm -q --qf '%{VERSION}\n' kernel-longterm | grep -q '^6\.12\.'

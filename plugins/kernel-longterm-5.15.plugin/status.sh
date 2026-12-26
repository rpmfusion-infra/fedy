#!/bin/bash

rpm -q --qf '%{VERSION}\n' kernel-longterm | grep -q '^5\.15\.'

#!/bin/bash

# Fedora uses the EL 10 build
rhel=$(rpm -E '%{?rhel}')

cat <<EOF > /etc/yum.repos.d/mongodb.repo
[Mongodb]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/${rhel:-10}/mongodb-org/8.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://pgp.mongodb.com/server-8.0.asc
EOF

dnf -y install mongodb-org || exit 1
systemctl enable mongod.service
systemctl start mongod.service
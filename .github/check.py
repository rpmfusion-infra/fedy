#!/usr/bin/env python3
"""Check plugin metadata and script syntax."""
import glob
import json
import os
import re
import shlex
import subprocess
import sys

# commands are spawned without a shell
OPERATORS = {'&&', '||', '|', ';', '>', '>>'}
errors, labels = [], {}

for script in sorted(glob.glob('plugins/*/*.sh')):
    if subprocess.run(['sh', '-n', script], capture_output=True).returncode:
        errors.append(f'{script}: syntax error')
    if re.search(r'\bdnf\b[^\n#]*\berase\b', open(script).read()):
        errors.append(f'{script}: "dnf erase" does not exist in dnf5')

# a global gitignore can keep a file a script reads out of a commit
tracked = set(subprocess.run(['git', '-c', 'safe.directory=*', 'ls-files', 'plugins'], capture_output=True, text=True, check=True).stdout.split('\n'))
for script in sorted(glob.glob('plugins/*/*.sh')):
    for name in re.findall(r'\$\(dirname "\$0"\)/([\w./-]+)', open(script).read()):
        if os.path.normpath(os.path.join(os.path.dirname(script), name)) not in tracked:
            errors.append(f'{script}: {name} is not tracked by git')

for path in sorted(glob.glob('plugins/*.plugin/metadata.json')):
    folder = os.path.dirname(path)
    try:
        data = json.load(open(path))
        for key in ('label', 'category', 'description', 'scripts'):
            if not data.get(key):
                errors.append(f'{path}: "{key}" is missing')
        arch = data.get('arch', ['x86_64'])
        if not isinstance(arch, list) or not arch or set(arch) - {'x86_64', 'aarch64'}:
            errors.append(f'{path}: "arch" must list x86_64 or aarch64')
        distro = data.get('distro', ['fedora'])
        if not isinstance(distro, list) or not distro or set(distro) - {'fedora', 'el9', 'el10'}:
            errors.append(f'{path}: "distro" must list fedora, el9 or el10')
        name = (data.get('category'), data.get('label'))
        if name in labels:
            errors.append(f'{path}: same label as {labels[name]}')
        labels[name] = path
        if 'exec' not in data.get('scripts', {}):
            errors.append(f'{path}: no "exec" script')
        for action, script in data.get('scripts', {}).items():
            command = script.get('command', '')
            words = shlex.split(command)
            if OPERATORS & set(words):
                errors.append(f'{path}: {action}: shell operator in command')
            if re.search(r'\bdnf\b.*\berase\b', command):
                errors.append(f'{path}: {action}: "dnf erase" does not exist in dnf5')
            for word in words:
                if (word.endswith('.sh') and not os.path.isabs(word)
                        and not os.path.isfile(os.path.join(folder, word))):
                    errors.append(f'{path}: {action}: {word} not found')
    except ValueError as error:
        errors.append(f'{path}: {error}')

json.load(open('config.json'))
print('\n'.join(errors) or f'{len(labels)} plugins ok')
sys.exit(bool(errors))

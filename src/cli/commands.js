// The commands of "fedy <command>"; the older --list, --add and friends are in cli.js
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import { PluginRepository } from '../core/repository.js';

// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

const HELP = {
    gui: ["gui", "Open the window"],
    search: ["search <term>", "Find programs by name or description"],
    list: ["list [--installed] [--category <name>]", "List the programs and whether they are installed"],
    info: ["info <name>", "Show the details of a program"],
    install: ["install [--force] <name>...", "Install programs"],
    remove: ["remove [--force] <name>...", "Remove programs"],
    export: ["export [<file>]", "Save the installed programs to a file (default: fedy-programs.json)"],
    import: ["import <file>", "Install the programs of such a file, after asking which ones"],
    backup: ["backup [<file> | off]", "Show, set or end the automatic backup of the installed programs"],
    help: ["help [<command>]", "Show this help"]
};

// Hardware differs between computers, as in the window
const UNCHECKED = ["Drivers"];

export class Commands {
    constructor(fedy) {
        this.fedy = fedy;
    }

    run(argv) {
        const [name, ...args] = argv;

        if (name === "help" || args.indexOf("--help") > -1) {
            return this._help(name === "help" ? args[0] : name);
        }

        if (!HELP.hasOwnProperty(name)) {
            print("Unknown command: " + name);
            this._help();
            return 2;
        }

        let status = 1;
        const loop = GLib.MainLoop.new(null, false);
        let done = false;

        this._load()
            .then(() => this["_" + name](args))
            .then(code => { status = code; })
            .catch(e => logError(e))
            .then(() => { done = true; loop.quit(); });

        if (!done) {
            loop.run();
        }

        return status;
    }

    _help(name) {
        if (HELP.hasOwnProperty(name)) {
            print("Usage: fedy " + HELP[name][0] + "\n\n" + HELP[name][1] + ".");
            return 0;
        }

        print("Usage: fedy <command>\n");
        Object.values(HELP).forEach(([usage, text]) => print("  fedy " + usage + "\n      " + text));
        print("\n<name> is shown by search and list.");
        return name ? 2 : 0;
    }

    _usage(name) {
        this._help(name);
        return Promise.resolve(2);
    }

    // Loads the programs and drops those the window would hide on this computer
    _load() {
        const cli = this.fedy.cli;

        this.fedy._settings = this.fedy._loadJSON(GLib.get_user_config_dir() + "/fedy/settings.json") || {};
        cli.pluginRepository = new PluginRepository(this.fedy);
        this.plugins = new Map();

        return Promise.all(Object.entries(cli.pluginRepository.plugins).map(([name, plugin]) => new Promise(resolve => {
            const show = plugin.scripts && plugin.scripts.show;
            const add = () => { this.plugins.set(name, plugin); resolve(); };

            if (!plugin.scripts || !plugin.scripts.exec) {
                resolve();
            } else if (!show || !show.command) {
                add();
            } else {
                this.fedy._runPluginCommand(plugin, show.command,
                                            (pid, status) => (status === 0 ? add() : resolve()),
                                            this.fedy._checkCommand);
            }
        }))).then(() => {
            // What export and import work on: programs, never tweaks
            this.fedy._rows = new Map([...this.plugins].filter(([, plugin]) => plugin.scripts.exec.label === "Install")
                                                       .map(([name, plugin]) => [name, { plugin }]));
        });
    }

    _installedNames() {
        return new Promise(resolve => this.fedy.backup._installed(resolve));
    }

    // Prints one line for each program, grouped by category
    _print(entries) {
        const sorted = entries.sort(([, a], [, b]) => a.category.localeCompare(b.category) ||
                                                      a.label.localeCompare(b.label));

        return Promise.all(sorted.map(([, plugin]) => this.fedy.cli.pluginRepository.promiseOfPluginStatus(plugin)))
            .then(statuses => sorted.map(([name, plugin], i) => [name, plugin, statuses[i].isPluginEnable()]));
    }

    _printLines(lines) {
        let category = "";

        lines.forEach(([name, plugin, enabled]) => {
            if (plugin.category !== category) {
                category = plugin.category;
                print("\n" + category);
            }

            print(`  ${enabled ? "✓" : " "} ${name.padEnd(28)} ${plugin.label}`);
        });
    }

    _search(args) {
        const term = args.join(" ").toLowerCase();

        if (!term) {
            return this._usage("search");
        }

        const found = [...this.plugins].filter(([name, plugin]) =>
            `${name} ${plugin.label} ${plugin.description}`.toLowerCase().indexOf(term) > -1);

        return this._print(found).then(lines => {
            this._printLines(lines);

            if (!lines.length) {
                print("Nothing found.");
            }

            return lines.length ? 0 : 1;
        });
    }

    _list(args) {
        let installed = false;
        let category = null;

        for (let i = 0; i < args.length; i++) {
            if (args[i] === "--installed") {
                installed = true;
            } else if (args[i] === "--category" && args[i + 1]) {
                category = args[++i].toLowerCase();
            } else {
                return this._usage("list");
            }
        }

        const entries = [...this.plugins].filter(([, plugin]) =>
            !category || plugin.category.toLowerCase() === category);

        if (category && !entries.length) {
            const names = new Set([...this.plugins.values()].map(plugin => plugin.category));

            print("No such category. Categories: " + [...names].sort().join(", "));
            return Promise.resolve(1);
        }

        return this._print(entries).then(lines => {
            this._printLines(lines.filter(([, plugin, enabled]) =>
                !installed || enabled && plugin.scripts.exec.label === "Install"));
            return 0;
        });
    }

    _find(name) {
        const plugin = this.plugins.get(name);

        if (!plugin) {
            print(`✗ No program named "${name}". Try: fedy search ${name}`);
        }

        return plugin;
    }

    _info(args) {
        if (args.length !== 1) {
            return this._usage("info");
        }

        const plugin = this._find(args[0]);

        if (!plugin) {
            return Promise.resolve(1);
        }

        return this.fedy.cli.pluginRepository.promiseOfPluginStatus(plugin).then(status => {
            print(`${plugin.label}\n  ${plugin.description}\n`);
            print("  Name:      " + args[0]);
            print("  Category:  " + plugin.category);
            print("  License:   " + (plugin.license || "unknown"));
            print((plugin.scripts.exec.label === "Install" ? "  Installed: " : "  Applied:   ") +
                  (status.isPluginEnable() ? "yes" : "no"));
            return 0;
        });
    }

    // Runs one after another through the same checks as --add and --remove
    _act(action, plugins) {
        return plugins.reduce((previous, plugin) => previous.then(ok =>
            this.fedy.cli.act(action, plugin, this.forced).then(report => {
                print(report || `✗ ${plugin.label} failed`);
                return ok && !!report && !report.startsWith("✗");
            })), Promise.resolve(true)).then(ok => (ok ? 0 : 1));
    }

    _change(command, action, args) {
        const force = args.indexOf("--force") > -1;
        const names = args.filter(arg => arg !== "--force");

        if (!names.length) {
            return this._usage(command);
        }

        const plugins = names.map(name => this._find(name));

        // Nothing is changed when one of the names is wrong
        if (plugins.some(plugin => !plugin)) {
            return Promise.resolve(1);
        }

        this.forced = force;
        return this._act(action, plugins);
    }

    _install(args) {
        return this._change("install", "add", args);
    }

    _remove(args) {
        return this._change("remove", "remove", args);
    }

    // The launcher changes into the program's directory, file names are meant from where it was called
    _path(file) {
        return GLib.canonicalize_filename(file, GLib.getenv("FEDY_CWD"));
    }

    _export(args) {
        if (args.length > 1 || (args[0] || "").startsWith("-")) {
            return this._usage("export");
        }

        const path = this._path(args[0] || "fedy-programs.json");

        return this._installedNames().then(names => {
            if (!this.fedy.backup._write(path, names)) {
                return 1;
            }

            print(`✓ Saved to ${path}, programs: ${names.length}`);
            return 0;
        });
    }

    _ask(question) {
        let Input;

        try {
            Input = imports.gi.GioUnix.InputStream;
        } catch (e) {
            Input = Gio.UnixInputStream;
        }

        print(question);

        const [line] = new Gio.DataInputStream({ base_stream: new Input({ fd: 0, close_fd: false }) })
            .read_line(null);

        return line ? ByteArray.toString(line).trim().toLowerCase() : "";
    }

    _import(args) {
        if (args.length !== 1) {
            return this._usage("import");
        }

        const path = this._path(args[0]);
        const names = this.fedy.backup._read(path);

        if (!names) {
            print(`✗ ${path}: This file is not a Fedy program list.`);
            return Promise.resolve(1);
        }

        return this._installedNames().then(installed => {
            const wanted = [...new Set(names)];
            const available = wanted.filter(name => this.fedy._rows.has(name));
            const ready = available.filter(name => installed.indexOf(name) < 0);
            const marked = name => UNCHECKED.indexOf(this.plugins.get(name).category) < 0;
            const section = (title, list) => list.length && print(`\n${title} (${list.length}):\n  ${list.join(", ")}`);

            section("Already installed", available.filter(name => installed.indexOf(name) > -1));
            section("Not available", wanted.filter(name => !this.fedy._rows.has(name)));

            if (!ready.length) {
                print("\nNothing to install.");
                return 0;
            }

            print(`\nReady to install (${ready.length}):`);
            ready.forEach((name, i) => print(`  ${String(i + 1).padStart(2)} [${marked(name) ? "x" : " "}] ` +
                                             `${this.plugins.get(name).label} (${this.plugins.get(name).category})`));

            const answer = this._ask("\nInstall the marked ones? [y/N, or the numbers to install]");
            let chosen = [];

            if (answer === "y" || answer === "yes") {
                chosen = ready.filter(marked);
            } else if (/^\d+([ ,]+\d+)*$/.test(answer)) {
                const numbers = answer.split(/[ ,]+/).map(Number);

                if (numbers.every(n => n >= 1 && n <= ready.length)) {
                    chosen = [...new Set(numbers)].map(n => ready[n - 1]);
                }
            }

            if (!chosen.length) {
                print("Nothing installed.");
                return 1;
            }

            return this._act("add", chosen.map(name => this.plugins.get(name)));
        });
    }

    _backup(args) {
        const current = this.fedy._settings.backup;

        if (args.length > 1 || (args[0] || "").startsWith("-")) {
            return this._usage("backup");
        }

        if (!args.length) {
            print(current ? "Automatic backup: " + current : "Automatic backup is off.");
            return Promise.resolve(0);
        }

        if (args[0] === "off") {
            if (!this.fedy._saveSetting("backup", "")) {
                return Promise.resolve(1);
            }
            print("✓ Automatic backup is off.");
            return Promise.resolve(0);
        }

        const path = this._path(args[0]);
        const kept = this.fedy.backup._kept(path);

        if (!kept) {
            return Promise.resolve(1);
        }

        return this._installedNames().then(names => {
            if (!this.fedy.backup._write(path, names.concat(kept))) {
                return 1;
            }

            if (!this.fedy._saveSetting("backup", path)) {
                return 1;
            }
            print("✓ Automatic backup: " + path + "\nKeep a copy outside this computer to use it after a reinstall.");
            return 0;
        });
    }
};

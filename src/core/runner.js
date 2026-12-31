// Running the commands of plugins
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import Gettext from 'gettext';
import { fill } from './text.js';

const _ = Gettext.domain("fedy").gettext;
// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

// Methods of the application object
export const Runner = {
    // For status checks: only the exit code counts, "package x is not installed" is noise
    _checkCommand(workingdir, command, callback) {
        this._executeCommand(workingdir, command, callback,
                             GLib.SpawnFlags.STDOUT_TO_DEV_NULL | GLib.SpawnFlags.STDERR_TO_DEV_NULL);
    },

    _executeCommand(workingdir, command, callback = () => {}, flags = 0) {
        let argvp;

        try {
            [ , argvp ] = GLib.shell_parse_argv(command);
        } catch (e) {
            print("Failed to parse command: " + e.message);
            callback(null, 1, e);

            return;
        }

        let envp = GLib.get_environ();

        let currdir = GLib.get_current_dir();

        let path = GLib.environ_getenv(envp, "PATH");

        envp = GLib.environ_setenv(envp, "PATH", currdir + "/bin:" + path, true);

        // The chosen language is for Fedy, not for what the plugins run
        // Undefined: terminal commands never applied a language, so there is nothing to restore
        if (this._systemLanguage !== undefined) {
            envp = this._systemLanguage ? GLib.environ_setenv(envp, "LANGUAGE", this._systemLanguage, true)
                                        : GLib.environ_unsetenv(envp, "LANGUAGE");
        }

        let ok, pid;

        try {
            [ ok, pid ] = GLib.spawn_async(workingdir, argvp, envp,
                                       GLib.SpawnFlags.SEARCH_PATH_FROM_ENVP | GLib.SpawnFlags.DO_NOT_REAP_CHILD |
                                           flags, null);
        } catch (e) {
            print("Failed to run process: " + e.message);

            callback(null, 1, e);

            return;
        }

        if (ok === false) {
            callback(pid, 1);

            return;
        }

        if (typeof pid === "number") {
            GLib.child_watch_add(GLib.PRIORITY_DEFAULT, pid, (...args) => {
                GLib.spawn_close_pid(pid);

                callback.apply(this, args);
            });
        }
    },

    _queueCommand(...args) {
        function run(wd, cmd, cb) {
            this._executeCommand(wd, cmd, (...a) => {
                this._queue.splice(0, 1);

                cb.apply(this, a);

                if (this._queue.length) {
                    run.apply(this, this._queue[0]);
                }
            });
        }

        this._queue = this._queue || [];

        this._queue.push(args);

        if (this._queue.length === 1) {
            run.apply(this, args);
        }
    },

    _scanMaliciousCommand(plugin, command) {
        let mal = this._config.malicious || [];

        let parts = command.split(";");

        parts.push(command);

        let scripts = command.match(/[^\s"';]+\.(?:sh|bash)\b/g) || [];

        // The words as they are spawned find quoted names that contain spaces
        try {
            let [ , words ] = GLib.shell_parse_argv(command);

            scripts = scripts.concat(words.filter(w => /\.(?:sh|bash)$/.test(w)));
        } catch (e) {
            // _executeCommand reports it
        }

        for (let script of new Set(scripts)) {
            let file = Gio.File.new_for_path(GLib.canonicalize_filename(script, plugin.path));

            if (file.query_exists(null)) {
                let size = file.query_info("standard::size",
                                           Gio.FileQueryInfoFlags.NONE,
                                           null).get_size();

                try {
                    let stream = file.read(null);
                    let data = stream.read_bytes(size, null).get_data();
                    let content = (data instanceof Uint8Array) ? ByteArray.toString(data) : data.toString();

                    stream.close(null);

                    let lines = content.split(/\n/);

                    parts = parts.concat(lines);
                } catch (e) {
                    continue;
                }
            }
        }

        parts = parts.map(p => p.trim().replace(/^((sudo|pkexec|run-as-root)\s+(-\S+\s+)*)+/, "")).filter((p, i, s) => {
            return /^[^#]/.test(p) && p.length > 1 && s.indexOf(p) === i;
        });

        for (let item of mal) {
            if (Array.isArray(item.variations)) {
                for (let s of item.variations) {
                    let reg;

                    try {
                        reg = new RegExp(s);
                    } catch (e) {
                        print("Error parsing regex: " + e.message);

                        continue;
                    }

                    for (let p of parts) {
                        let malicious = reg.test(p);

                        if (malicious) {
                            // A rule of the user may lack it, and gettext takes only a string
                            return [ true, p, String(item.description || "harm the system") ];
                        }
                    }
                }
            }
        }

        return [ false, null, null ];
    },

    // A refused or declined command reports -1, which no exit status is: "unknown", not "failed"
    _runPluginCommand(plugin, cmd, cb = () => {}, runner = () => {}) {
        let [ malicious, command, description ] = this._scanMaliciousCommand(plugin, cmd);

        // Terminal commands have no window to ask in
        if (malicious && !this._window) {
            printerr("✗ Not run without your confirmation in the window: " + plugin.label + ": " + command);
            cb(null, -1);
            return;
        }

        if (malicious) {
            this._showDialog({
                type: "question",
                text: fill(_("The plugin %s is trying to run the command \n%s, \nwhich might %s. \nRun it anyway?"),
                           "<b>" + GLib.markup_escape_text(plugin.label, -1) + "</b>",
                           "<tt>" + GLib.markup_escape_text(command, -1) + "</tt>",
                           "<b>" + GLib.markup_escape_text(_(description), -1) + "</b>"),
                action: _("Run Anyway")
            }, (dialog, response) => {
                switch (response) {
                case Gtk.ResponseType.ACCEPT:
                    runner.call(this, plugin.path, cmd, cb);
                    break;
                default:
                    cb(null, -1);
                    break;
                }
            });

            return;
        }

        runner.call(this, plugin.path, cmd, cb);
    },

    _getPluginStatus(plugin, callback) {
        if (typeof callback !== "function") {
            return;
        }

        let scripts = plugin.scripts;

        if (scripts.status && scripts.status.command) {
            this._runPluginCommand(plugin, scripts.status.command, (pid, status) => {
                if (status === 0) {
                    // Without "undo" the button says Remove and stays insensitive
                    callback(scripts.undo || { label: "Remove", command: "" }, status);
                } else {
                    callback(scripts.exec, status);
                }
            }, this._checkCommand);
        } else {
            callback(scripts.exec, 1);
        }
    }
};

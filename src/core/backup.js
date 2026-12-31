// Save the list of installed programs to a JSON file, and install from such a file
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gettext from 'gettext';

const _ = Gettext.domain("fedy").gettext;
// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

export class Backup {
    constructor(app) {
        this.app = app;
    }

    // Names are the plugin folders, which stay the same when a label is translated or renamed
    _read(path) {
        const data = this.app._loadJSON(path);

        // The names are printed, so control characters of a foreign file must not reach the terminal
        return data && Array.isArray(data.programs)
            ? data.programs.filter(n => typeof n === "string" && !/[\x00-\x1f\x7f-\x9f]/.test(n)) : null;
    }

    // The list to change: empty for a new file, null for a file that must not be overwritten
    _kept(path) {
        if (!GLib.file_test(path, GLib.FileTest.EXISTS)) {
            return [];
        }

        const names = this._read(path);

        if (!names) {
            this._report(path + ": " + _("This file is not a Fedy program list."));
        }

        return names;
    }

    // There is no window on the command line
    _report(message) {
        print(message);

        if (this.app._window) {
            this.app._showDialog({ text: GLib.markup_escape_text(message, -1) });
        }
    }

    _write(path, names) {
        const data = { fedy: this.app._version(), saved: GLib.DateTime.new_now_local().format_iso8601(),
                       programs: [...new Set(names)].sort() };

        try {
            Gio.File.new_for_path(path).replace_contents(ByteArray.fromString(JSON.stringify(data, null, 2) + "\n"),
                                                         null, false, Gio.FileCreateFlags.NONE, null);
            return true;
        } catch (e) {
            this._report(e.message);
            return false;
        }
    }

    // Calls back with the names of all installed programs, once every status command has ended
    _installed(callback) {
        const programs = [...this.app._rows].filter(([, { plugin }]) =>
            plugin.scripts.exec.label === "Install" && plugin.scripts.status);
        const names = [];
        let pending = programs.length;

        programs.forEach(([name, { plugin }]) => this.app._getPluginStatus(plugin, (action, status) => {
            if (status === 0) {
                names.push(name);
            }

            if (--pending === 0) {
                callback(names);
            }
        }));
    }

    // The backup only loses a program that is removed in Fedy, so a reinstalled system cannot empty it
    update() {
        const path = this.app._settings.backup;

        if (path) {
            this._installed(names => {
                const kept = this._kept(path);

                if (kept) {
                    this._write(path, names.concat(kept));
                }
            });
        }
    }

    // False after a failure that was reported, so that the window stays for the message
    record(plugin, removed) {
        const path = this.app._readSettings().backup;

        if (path && plugin.scripts.exec.label === "Install") {
            const name = GLib.path_get_basename(plugin.path).replace(/\.plugin$/, "");
            const kept = this._kept(path);

            if (!kept) {
                return false;
            }

            const names = kept.filter(n => n !== name);

            return this._write(path, removed ? names : names.concat(name));
        }

        return true;
    }
}

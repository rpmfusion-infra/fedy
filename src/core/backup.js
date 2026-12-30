// Save the list of installed programs to a JSON file, and install from such a file
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw?version=1';
import Gettext from 'gettext';

const _ = Gettext.domain("fedy").gettext;
// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

// Hardware differs between computers, so these are not preselected
const UNCHECKED = ["Drivers"];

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

    record(plugin, removed) {
        const path = this.app._readSettings().backup;

        if (path && plugin.scripts.exec.label === "Install") {
            const name = GLib.path_get_basename(plugin.path).replace(/\.plugin$/, "");
            const kept = this._kept(path);

            if (kept) {
                const names = kept.filter(n => n !== name);

                this._write(path, removed ? names : names.concat(name));
            }
        }
    }

    _chooser(title, action, callback) {
        const chooser = new Gtk.FileChooserNative({ title: title, action: action, modal: true,
                                                    transient_for: this.app._window });
        const filter = new Gtk.FileFilter({ name: "JSON" });

        filter.add_pattern("*.json");
        chooser.add_filter(filter);

        if (action === Gtk.FileChooserAction.SAVE) {
            chooser.set_current_name("fedy-programs.json");
        }

        chooser.connect("response", (source, response) => {
            this._open = null;
            callback(response === Gtk.ResponseType.ACCEPT ? chooser.get_file().get_path() : null);
        });

        this._open = chooser; // otherwise it is garbage collected while open
        chooser.show();
    }

    exportList() {
        this._chooser(_("Export Programs"), Gtk.FileChooserAction.SAVE,
                      path => path && this._installed(names => this._write(path, names)));
    }

    importList() {
        this._chooser(_("Import Programs"), Gtk.FileChooserAction.OPEN, path => {
            if (!path) {
                return;
            }

            const names = this._read(path);

            if (!names) {
                this.app._showDialog({ text: _("This file is not a Fedy program list.") });
                return;
            }

            this._installed(installed => this.review(names, installed));
        });
    }

    review(names, installed) {
        const window = new Adw.Window({ title: _("Import Programs"), modal: true, transient_for: this.app._window,
                                        default_width: 560, default_height: 620 });
        const install = new Gtk.Button({ label: _("Install") });
        const header = new Adw.HeaderBar();
        const page = new Adw.PreferencesPage();
        const groups = { new: [], installed: [], missing: [] };
        const checks = [];

        for (const name of new Set(names)) {
            const entry = this.app._rows.get(name);

            if (!entry || !entry.row.visible) {
                groups.missing.push({ name });
            } else {
                groups[installed.indexOf(name) > -1 ? "installed" : "new"].push({ name, ...entry });
            }
        }

        const count = () => install.set_sensitive(checks.some(([check]) => check.active));

        for (const [key, title] of [["new", _("Ready to Install")], ["installed", _("Already Installed")],
                                    ["missing", _("Not Available")]]) {
            if (!groups[key].length) {
                continue;
            }

            const group = new Adw.PreferencesGroup({ title: title + " (" + groups[key].length + ")" });

            for (const { name, plugin, button, spinner } of groups[key]) {
                const row = new Adw.ActionRow({
                    title: GLib.markup_escape_text(plugin ? plugin.label : name, -1),
                    subtitle: plugin ? GLib.markup_escape_text(_(plugin.category), -1) : ""
                });

                if (key === "new") {
                    const check = new Gtk.CheckButton({ active: UNCHECKED.indexOf(plugin.category) < 0 });

                    check.connect("toggled", count);
                    checks.push([check, button, spinner, plugin]);
                    row.add_prefix(check);
                    row.set_activatable_widget(check);
                }

                group.add(row);
            }

            page.add(group);
        }

        install.add_css_class("suggested-action");
        install.connect("clicked", () => {
            window.destroy();
            // Same path as a click in the list: queued, checked and reported one by one
            checks.filter(([check]) => check.active)
                  .forEach(([, button, spinner, plugin]) =>
                      this.app._handleTask(button, spinner, plugin, _(plugin.scripts.exec.label)));
        });
        count();
        header.pack_end(install);

        const view = new Adw.ToolbarView({ content: page });

        view.add_top_bar(header);
        window.set_content(view);
        window.present();
    }

    // Preferences row: a list that is kept up to date after every install and removal
    preferencesRow() {
        this.app._settings = this.app._readSettings();

        const row = new Adw.ActionRow({ title: _("Automatic Backup") });
        const toggle = new Gtk.Switch({ valign: Gtk.Align.CENTER, active: !!this.app._settings.backup });
        const describe = () => row.set_subtitle(GLib.markup_escape_text(
            (this.app._settings.backup || _("Keep a list of installed programs in a file")) + "\n" +
            _("Store it outside this computer to use it after a reinstall"), -1));

        toggle.connect("notify::active", () => {
            if (!toggle.active) {
                this.app._saveSetting("backup", "");
                describe();
            } else if (!this.app._settings.backup) {
                this._chooser(_("Automatic Backup"), Gtk.FileChooserAction.SAVE, path => {
                    if (path && this._kept(path)) {
                        this.app._saveSetting("backup", path);
                        describe();
                        this.update();
                    } else {
                        toggle.set_active(false);
                    }
                });
            }
        });

        describe();
        row.add_suffix(toggle);
        row.set_activatable_widget(toggle);

        return row;
    }
}

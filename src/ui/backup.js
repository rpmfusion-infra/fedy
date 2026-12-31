// Export, import and the preference of the automatic backup
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw?version=1';
import Gettext from 'gettext';
import { Backup } from '../core/backup.js';

const _ = Gettext.domain("fedy").gettext;

// Hardware differs between computers, so these are not preselected
const UNCHECKED = ["Drivers"];

Object.assign(Backup.prototype, {
    _chooser(title, action, callback) {
        const chooser = new Gtk.FileChooserNative({ title: title, action: action, modal: true,
                                                    transient_for: this.app._window });
        const filter = new Gtk.FileFilter({ name: "JSON" });

        filter.add_pattern("*.json");
        chooser.add_filter(filter);

        if (action === Gtk.FileChooserAction.SAVE) {
            chooser.set_current_name("fedy-programs.json");
            // Without a portal GTK starts in the working directory, which is Fedy's read-only one
            chooser.set_current_folder(Gio.File.new_for_path(GLib.get_home_dir()));
        }

        chooser.connect("response", (source, response) => {
            this._open = null;
            callback(response === Gtk.ResponseType.ACCEPT ? chooser.get_file().get_path() : null);
        });

        this._open = chooser; // otherwise it is garbage collected while open
        chooser.show();
    },

    exportList() {
        this._chooser(_("Export Programs"), Gtk.FileChooserAction.SAVE,
                      path => path && this._installed(names => this._write(path, names)));
    },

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
    },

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
                    subtitle: plugin ? GLib.markup_escape_text(
                        _(plugin.category) + (plugin.user ? "\n" + _("User plugin") : ""), -1) : ""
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
    },

    // Preferences row: a list that is kept up to date after every install and removal
    preferencesRow() {
        this.app._settings = this.app._readSettings();

        const row = new Adw.ActionRow({ title: _("Automatic Backup") });
        const toggle = new Gtk.Switch({ valign: Gtk.Align.CENTER, active: !!this.app._settings.backup });
        const describe = () => row.set_subtitle(GLib.markup_escape_text(
            (this.app._settings.backup || _("Keep a list of installed programs in a file")) + "\n" +
            _("Store it outside this computer to use it after a reinstall"), -1));

        // On failure the old value and the switch come back
        const save = path => {
            const old = this.app._settings.backup;

            if (this.app._saveSetting("backup", path)) {
                return true;
            }

            this.app._settings.backup = old;
            toggle.set_active(!!old);
            this._report(_("Failed to save the settings."));
            return false;
        };

        toggle.connect("notify::active", () => {
            if (!toggle.active) {
                // Nothing to end after a cancelled or failed switching on
                if (this.app._settings.backup) {
                    save("");
                    describe();
                }
            } else if (!this.app._settings.backup) {
                this._chooser(_("Automatic Backup"), Gtk.FileChooserAction.SAVE, path => {
                    const kept = path && this._kept(path);

                    // Written first: a path that cannot be written is not saved
                    if (kept && this._write(path, kept)) {
                        if (save(path)) {
                            describe();
                            this.update();
                        }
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
});

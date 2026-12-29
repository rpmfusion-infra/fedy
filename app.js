#!/usr/bin/gjs

imports.searchPath.unshift('.');
// force GTK 3
imports.gi.versions.Gtk = '3.0';
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Gtk = imports.gi.Gtk;
const Gdk = imports.gi.Gdk;
const GdkPixbuf = imports.gi.GdkPixbuf;
const Pango = imports.gi.Pango;
const System = imports.system;
const FedyCli = imports.cli.FedyCli;
const ByteArray = imports.byteArray;

const _ = imports.gettext.domain("fedy").gettext;
// Each %s is replaced by the next value
const fill = (text, ...values) => text.replace(/%s/g, () => values.shift());

const APP_NAME = "Fedy";
// Own names, so each one is readable whatever the current language is
const LANGUAGES = [["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["it", "Italiano"],
                   ["es", "Español"], ["pt", "Português"], ["ru", "Русский"], ["zh_CN", "简体中文"]];
// Below this the categories move from the sidebar to a drop-down
const NARROW_WIDTH = 600;
const PROJECT_URL = "https://github.com/rpmfusion-infra/fedy";

class Application {
    constructor() {
        this.application = new Gtk.Application({
            application_id: "org.rpmfusion.fedy",
            flags: Gio.ApplicationFlags.FLAGS_NONE
        });

        this.application.connect("activate", () => this._onActivate());
        this.application.connect("startup", () => this._onStartup());

        this.cli = new FedyCli(this);
    }

    _buildUI() {
        this._window = new Gtk.ApplicationWindow({
                application: this.application,
                window_position: Gtk.WindowPosition.CENTER,
                title: APP_NAME
            });

        try {
            let icon = Gtk.IconTheme.get_default().load_icon("fedy", 48, 0);

            this._window.set_icon(icon);
        } catch (e) {
            print("Failed to load application icon: " + e.message);
        }

        this._headerbar = new Gtk.HeaderBar({ show_close_button: true });

        this._renderPlugins();

        // Leave room for panels and the title bar; no fixed minimum, so the window can be tiled
        const display = Gdk.Display.get_default();
        const area = (display.get_primary_monitor() || display.get_monitor(0)).get_workarea();

        this._window.set_default_size(Math.min(900, area.width - 40), Math.min(640, area.height - 120));
        this._window.set_titlebar(this._headerbar);
        this._window.show_all();

        // Hide the window if any task is running
        this._window.connect("delete_event", w => {
            if (this._queue && this._queue.length) {
                w.hide();

                return true;
            }

            return false;
        });
    }

    _onActivate() {
        this._window.present();
    }

    _onStartup() {
        this._loadSettings();
        this._loadConfig();
        this._loadPlugins();
        this._buildUI();
    }

    _extendObject(...objs) {
        let orig = objs[0];

        if (typeof orig !== "object" || orig === null) {
            return orig;
        }

        for (let i = 1, l = objs.length; i < l; i++) {
            if (typeof objs[i] !== "object" || objs[i] === null) {
                return orig;
            }

            for (let o in objs[i]) {
                if (objs[i].hasOwnProperty(o)) {
                    if (Array.isArray(orig[o]) && Array.isArray(objs[i][o])) {
                        orig[o].push(...objs[i][o]);
                    } else if (typeof orig[o] === "object") {
                        this._extendObject(orig[o], objs[i][o]);
                    } else {
                        orig[o] = objs[i][o];
                    }
                }
            }
        }

        return orig;
    }

    _loadJSON(path) {
        let parsed;

        let file = Gio.File.new_for_path(path);

        if (file.query_exists(null)) {
            let size = file.query_info("standard::size",
                                       Gio.FileQueryInfoFlags.NONE,
                                       null).get_size();

            try {
                let data = file.read(null).read_bytes(size, null).get_data();
                let content = (data instanceof Uint8Array) ? ByteArray.toString(data) : data.toString();
                parsed = JSON.parse(content);
            } catch (e) {
                print("Error loading file " + file.get_path() + " : " + e.message);
            }
        }

        return parsed;
    }

    _showDialog(modal = {}, callback = () => {}) {
        let type, buttons;

        switch (modal.type) {
        case "info":
            type = Gtk.MessageType.INFO;
            buttons = Gtk.ButtonsType.OK;
            break;
        case "warning":
            type = Gtk.MessageType.WARNING;
            buttons = Gtk.ButtonsType.OK_CANCEL;
            break;
        case "question":
            type = Gtk.MessageType.QUESTION;
            buttons = Gtk.ButtonsType.NONE;
            break;
        default:
            type = Gtk.MessageType.OTHER;
            buttons = Gtk.ButtonsType.NONE;
            break;
        }

        let dialog = new Gtk.MessageDialog({
            modal: true,
            message_type: type,
            buttons: buttons,
            text: modal.text || "",
            use_markup: true,
            transient_for: this._window
        });

        if (modal.type === "question") {
            // Buttons name the action; the safe one is the default
            dialog.add_button(_("Cancel"), Gtk.ResponseType.CANCEL);
            dialog.add_button(modal.action || _("Continue"), Gtk.ResponseType.ACCEPT)
                .get_style_context().add_class("destructive-action");
            dialog.set_default_response(Gtk.ResponseType.CANCEL);
        }

        dialog.connect("response", (...args) => {
            callback.apply(this, args);

            dialog.destroy();
        });

        dialog.show_all();
    }

    _executeCommand(workingdir, command, callback = () => {}) {
        let [ status, argvp ] = GLib.shell_parse_argv(command);

        if (status === false) {
            callback(null, 1);
        }

        let envp = GLib.get_environ();

        let currdir = GLib.get_current_dir();

        let path = GLib.environ_getenv(envp, "PATH");

        envp = GLib.environ_setenv(envp, "PATH", currdir + "/bin:" + path, true);

        // The chosen language is for Fedy, not for what the plugins run
        envp = this._systemLanguage ? GLib.environ_setenv(envp, "LANGUAGE", this._systemLanguage, true)
                                    : GLib.environ_unsetenv(envp, "LANGUAGE");

        let ok, pid;

        try {
            [ ok, pid ] = GLib.spawn_async(workingdir, argvp, envp,
                                       GLib.SpawnFlags.SEARCH_PATH_FROM_ENVP | GLib.SpawnFlags.DO_NOT_REAP_CHILD, null);
        } catch (e) {
            print("Failed to run process: " + e.message);

            callback(null, 1, e);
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
    }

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
    }

    _scanMaliciousCommand(plugin, command) {
        let mal = this._config.malicious || [];

        let parts = command.split(";");

        parts.push(command);

        let scripts = command.match(/\S+\.(?:sh|bash)\b/g);

        if (Array.isArray(scripts)) {
            for (let script of scripts) {
                let file = Gio.File.new_for_path(plugin.path + "/" + script);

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
        }

        parts = parts.map(p => p.trim()).filter((p, i, s) => {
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
                            return [ true, p, item.description ];
                        }
                    }
                }
            }
        }

        return [ false, null, null ];
    }

    _runPluginCommand(plugin, cmd, cb = () => {}, runner = () => {}) {
        let [ malicious, command, description ] = this._scanMaliciousCommand(plugin, cmd);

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
                    cb(null, 1);
                    break;
                }
            });

            return;
        }

        runner.call(this, plugin.path, cmd, cb);
    }

    _getPluginStatus(plugin, callback) {
        if (typeof callback !== "function") {
            return;
        }

        let scripts = plugin.scripts;

        if (scripts.status && scripts.status.command) {
            this._runPluginCommand(plugin, scripts.status.command, (pid, status) => {
                if (status === 0) {
                    callback(scripts.undo, status);
                } else {
                    callback(scripts.exec, status);
                }
            }, this._executeCommand);
        } else {
            callback(scripts.exec, 1);
        }
    }

    _setButtonState(button, plugin) {
        this._getPluginStatus(plugin, (action, status) => {
            button.set_label(_(action.label));

            if (status === 0) {
                button.get_style_context().add_class("destructive-action");
            } else {
                button.get_style_context().add_class("suggested-action");
            }

            button.set_sensitive(!!action.command);
        });
    }

    _handleTask(button, spinner, plugin) {
        const shownLabel = button.get_label();

        spinner.start();

        button.set_label(_("Working…"));
        button.get_style_context().remove_class("suggested-action");
        button.get_style_context().remove_class("destructive-action");
        button.set_sensitive(false);

        this._getPluginStatus(plugin, (action) => {
            // The state changed since the button was drawn: redraw, do not run the other action
            if (_(action.label) !== shownLabel) {
                spinner.stop();
                this._setButtonState(button, plugin);

                return;
            }

            this._runPluginCommand(plugin, action.command, (pid, status) => {

                const notification = Gio.Notification.new(status === 0 ? _("Task Completed") : _("Task Failed"));

                notification.set_body(fill(status === 0 ? _("%s (%s) successfully completed.") : _("%s (%s) failed."),
                                           plugin.label, _(action.label)));
                notification.set_icon(new Gio.ThemedIcon({ name: "fedy" }));

                if (status !== 0) {
                    notification.set_priority(Gio.NotificationPriority.HIGH);
                }

                // One notification per plugin, a newer result replaces the older one
                this.application.send_notification(plugin.category + "-" + plugin.label, notification);

                if (!this._window.visible && !(this._queue && this._queue.length)) {
                    this._window.close();

                    return;
                }

                spinner.stop();

                if (status === 0) {
                    button.set_label(_("Finished!"));
                } else {
                    button.set_label(_("Error!"));
                }

                GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
                    this._setButtonState(button, plugin);

                    return false;
                });
            }, this._queueCommand);
        });
    }

    // Themed icons are scaled by GTK; files are rendered for the screen's scale factor
    _setIcon(image, plugin) {
        image.set_pixel_size(48);

        if (plugin.icon && Gtk.IconTheme.get_default().has_icon(plugin.icon)) {
            image.set_from_icon_name(plugin.icon, Gtk.IconSize.DIALOG);
            return;
        }

        const path = plugin.icon && ["", ".svg", ".png"]
            .map(ext => plugin.path + "/" + plugin.icon + ext)
            .find(file => GLib.file_test(file, GLib.FileTest.IS_REGULAR));

        if (path) {
            try {
                // shortcut: fixed at start, redraw on notify::scale-factor if mixed-DPI screens need it
                const scale = this._window.get_scale_factor();
                const pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_size(path, 48 * scale, 48 * scale);

                image.set_from_surface(Gdk.cairo_surface_create_from_pixbuf(pixbuf, scale, null));
                return;
            } catch (e) {
                printerr("Failed to load " + path + ": " + e.message);
            }
        }

        image.set_from_icon_name("system-run", Gtk.IconSize.DIALOG);
    }

    _renderPlugins() {
        let stack = new Gtk.Stack({ transition_type: Gtk.StackTransitionType.CROSSFADE });

        this._stack = stack;

        stack.set_vexpand(true);

        this._panes = {};

        let categories = Object.keys(this._plugins).sort();

        let sort = (row1, row2) => {
            let label1 = row1.get_children()[0].get_children()[4].get_text(),
                label2 = row2.get_children()[0].get_children()[4].get_text();

            if (label1 > label2) {
                return 1;
            } else if (label1 < label2) {
                return -1;
            } else {
                return 0;
            }
        };

        let setvisible = (plugin, grid) => {
            this._runPluginCommand(plugin, plugin.scripts.show.command, (pid, status) => {
                grid.set_visible(status === 0);
            }, this._executeCommand);
        };

        for (let category of categories) {
            this._panes[category] = new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER });

            let list = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE });

            list.get_style_context().add_class("view");

            list.set_sort_func(sort);

            for (let item in this._plugins[category]) {
                let plugin = this._plugins[category][item];
                print('fedy: loading plugin ' + plugin.category + '::' + plugin.label);

                let grid = new Gtk.Grid({
                    row_spacing: 5,
                    column_spacing: 10,
                    margin: 5
                });

                let image = new Gtk.Image();

                this._setIcon(image, plugin);

                grid.attach(image, 0, 1, 1, 2);

                let label = new Gtk.Label({
                    halign: Gtk.Align.START,
                    expand: false,
                    wrap: true,
                    wrap_mode: Pango.WrapMode.WORD_CHAR,
                    xalign: 0
                });

                label.set_markup("<b>" + GLib.markup_escape_text(plugin.label, -1) + "</b>");

                grid.attach(label, 1, 1, 1, 1);

                let license = new Gtk.Label({
                    halign: Gtk.Align.START,
                    expand: true,
                    ellipsize: Pango.EllipsizeMode.END
                });

                if (plugin.license !== null) {
                    license.set_text((Array.isArray(plugin.license) ? plugin.license.join(", ") : plugin.license) || "");
                    license.set_opacity(0.7);
                }

                grid.attach_next_to(license, label, Gtk.PositionType.RIGHT, 1, 1);

                let description = new Gtk.Label({
                    label: plugin.description,
                    halign: Gtk.Align.START,
                    expand: true,
                    wrap: true,
                    wrap_mode: Pango.WrapMode.WORD_CHAR,
                    xalign: 0
                });

                grid.attach(description, 1, 2, 2, 1);

                if (plugin.scripts) {
                    if (plugin.scripts.exec) {
                        let spinner = new Gtk.Spinner({ active: false });

                        grid.attach(spinner, 2, 1, 1, 2);

                        let box = new Gtk.Box({
                            orientation: Gtk.Orientation.VERTICAL,
                            halign: Gtk.Align.END
                        });

                        let button = new Gtk.Button({
                            label: _(plugin.scripts.exec.label),
                            sensitive: false
                        });

                        this._setButtonState(button, plugin);

                        button.connect("clicked", () => this._handleTask(button, spinner, plugin));

                        box.set_center_widget(button);

                        grid.attach(box, 3, 1, 1, 2);
                    }

                    if (plugin.scripts.show && plugin.scripts.show.command) {
                        setvisible(plugin, grid);
                    }
                }

                list.add(grid);
            }

            this._panes[category].add(list);

            stack.add_titled(this._panes[category], category, _(category));
        }

        let searchentry = new Gtk.SearchEntry();

        searchentry.connect("search_changed", (entry) => {
            let searchtext = entry.get_text().toLowerCase();

            let filter = (row) => {
                let items = row.get_children()[0].get_children(),
                    title = items[4].get_text(),
                    description = items[2].get_label();

                return (title + description).toLowerCase().indexOf(searchtext) > -1;
            };

            let children = stack.get_children();

            for (let child of children) {
                let listbox = child.get_children()[0].get_children()[0];

                listbox.set_filter_func(filter);
            }
        });

        let searchbar = new Gtk.SearchBar();

        searchbar.add(searchentry);
        searchbar.connect_entry(searchentry);

        let searchicon = new Gtk.Image();

        searchicon.set_from_icon_name("edit-find-symbolic", Gtk.IconSize.BUTTON);

        // The primary menu comes first so it sits next to the window controls
        let about = new Gio.SimpleAction({ name: "about" });

        about.connect("activate", () => this._showAbout());
        this.application.add_action(about);

        let preferences = new Gio.SimpleAction({ name: "preferences" });

        preferences.connect("activate", () => this._showPreferences());
        this.application.add_action(preferences);
        this.application.set_accels_for_action("app.preferences", ["<Primary>comma"]);

        let menu = new Gio.Menu();

        menu.append(_("Preferences"), "app.preferences");
        menu.append(_("Keyboard Shortcuts"), "win.show-help-overlay");
        menu.append(fill(_("About %s"), APP_NAME), "app.about");

        let menubutton = new Gtk.MenuButton({
            image: Gtk.Image.new_from_icon_name("open-menu-symbolic", Gtk.IconSize.BUTTON),
            always_show_image: true,
            menu_model: menu,
            tooltip_text: _("Main Menu")
        });

        this._headerbar.pack_end(menubutton);

        let searchbutton = new Gtk.ToggleButton({
            image: searchicon,
            always_show_image: true,
            tooltip_text: _("Search")
        });

        searchbutton.connect("toggled", b => searchbar.set_search_mode(b.get_active()));

        this._headerbar.pack_end(searchbutton);

        this._setShortcuts({ searchbar, searchbutton, menubutton, stack, categories });

        this._headerbar.set_title(APP_NAME);

        let content = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL });

        // Replaces the sidebar in narrow windows
        const chooser = new Gtk.ComboBoxText({ margin: 6, no_show_all: true });
        const sidebar = [];

        if (categories.length > 1) {
            // A scrolled window has no minimum width, so the window can get narrow enough to switch
            const scroller = new Gtk.ScrolledWindow({
                hscrollbar_policy: Gtk.PolicyType.EXTERNAL,
                vscrollbar_policy: Gtk.PolicyType.NEVER,
                propagate_natural_width: true
            });

            scroller.add(new Gtk.StackSidebar({ stack: stack }));
            sidebar.push(scroller, new Gtk.Separator({ orientation: Gtk.Orientation.VERTICAL }));
            sidebar.forEach(widget => content.add(widget));

            categories.forEach(category => chooser.append(category, _(category)));
            chooser.set_active_id(categories[0]);
            chooser.connect("changed", () => stack.set_visible_child_name(chooser.get_active_id()));
            stack.connect("notify::visible-child-name",
                          () => chooser.set_active_id(stack.get_visible_child_name()));

            this._adaptToWidth(chooser, sidebar);
        }

        stack.set_hexpand(true);
        content.add(stack);

        let vbox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL });

        vbox.add(searchbar);
        vbox.add(chooser);
        vbox.add(content);

        this._window.add(vbox);
    }

    _adaptToWidth(chooser, sidebar) {
        let narrow = false;

        this._window.connect("size-allocate", () => {
            const [width] = this._window.get_size();

            if ((width < NARROW_WIDTH) === narrow) {
                return;
            }

            narrow = !narrow;

            // Widgets must not change while they are being allocated
            GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
                chooser.set_visible(narrow);
                sidebar.forEach(widget => widget.set_visible(!narrow));
                return false;
            });
        });
    }

    _setShortcuts({ searchbar, searchbutton, menubutton, stack, categories }) {
        let addAction = (name, accels, activate) => {
            let action = new Gio.SimpleAction({ name: name });

            action.connect("activate", activate);
            this.application.add_action(action);
            this.application.set_accels_for_action("app." + name, accels);
        };

        // Closing keeps running tasks alive, see delete_event
        addAction("quit", ["<Primary>q", "<Primary>w"], () => this._window.close());
        addAction("search", ["<Primary>f"], () => searchbutton.set_active(!searchbutton.get_active()));
        addAction("menu", ["F10"], () => menubutton.set_active(!menubutton.get_active()));

        categories.slice(0, 9).forEach((category, i) => {
            addAction("view" + (i + 1), ["<Alt>" + (i + 1)], () => stack.set_visible_child_name(category));
        });

        // Typing anywhere starts a search, Escape ends it
        this._window.connect("key-press-event", (w, event) => searchbar.handle_event(event));
        searchbar.connect("notify::search-mode-enabled",
                          () => searchbutton.set_active(searchbar.get_search_mode()));

        this._window.set_help_overlay(this._shortcutsWindow());
        this.application.set_accels_for_action("win.show-help-overlay", ["<Primary>question"]);
    }

    _shortcutsWindow() {
        let shortcuts = [
            ["<Primary>f", _("Search")],
            ["Escape", _("End the search")],
            ["<Alt>1...8", _("Switch to a category")],
            ["F10", _("Open the main menu")],
            ["<Primary>comma", _("Preferences")],
            ["<Primary>question", _("Keyboard shortcuts")],
            ["<Primary>w <Primary>q", fill(_("Close %s"), APP_NAME)]
        ];

        let items = shortcuts.map(([accelerator, title]) =>
            '<child><object class="GtkShortcutsShortcut">' +
            '<property name="visible">1</property>' +
            '<property name="accelerator">' + GLib.markup_escape_text(accelerator, -1) + '</property>' +
            '<property name="title">' + GLib.markup_escape_text(title, -1) + '</property>' +
            '</object></child>').join("");

        // GTK 3 can only fill a shortcuts window reliably from a UI definition
        let builder = Gtk.Builder.new_from_string(
            '<interface><object class="GtkShortcutsWindow" id="shortcuts"><property name="modal">1</property>' +
            '<child><object class="GtkShortcutsSection"><property name="visible">1</property>' +
            '<property name="section-name">general</property>' +
            '<child><object class="GtkShortcutsGroup"><property name="visible">1</property>' +
            '<property name="title">' + GLib.markup_escape_text(_("General"), -1) + '</property>' + items +
            '</object></child></object></child></object></interface>', -1);

        return builder.get_object("shortcuts");
    }

    // Own file: the plugin configuration in the data directory is merged with the system one
    _loadSettings() {
        const saved = this._loadJSON(GLib.get_user_config_dir() + "/fedy/settings.json");

        this._settings = Object.assign({ style: "system", language: "system" }, saved);

        // Restored for the commands of plugins
        this._systemLanguage = GLib.getenv("LANGUAGE");

        this._applyLanguage();

        const source = Gio.SettingsSchemaSource.get_default();
        const schema = source && source.lookup("org.gnome.desktop.interface", true);

        if (schema && schema.has_key("color-scheme")) {
            this._desktop = new Gio.Settings({ schema_id: "org.gnome.desktop.interface" });
            this._desktop.connect("changed::color-scheme", () => this._applyStyle());
        }

        this._applyStyle();
    }

    _applyLanguage() {
        if (LANGUAGES.some(([code]) => code === this._settings.language)) {
            GLib.setenv("LANGUAGE", this._settings.language, true);
        } else if (this._systemLanguage) {
            GLib.setenv("LANGUAGE", this._systemLanguage, true);
        } else {
            GLib.unsetenv("LANGUAGE");
        }

        // Makes gettext read LANGUAGE again
        imports.gettext.textdomain("fedy");
    }

    // Build a new window in the new language, keeping size, category and the open Preferences
    _reloadUI() {
        const old = this._window;
        const [width, height] = old.get_size();
        const category = this._stack.get_visible_child_name();

        this._applyLanguage();
        this._buildUI();

        this._window.resize(width, height);

        if (old.is_maximized) {
            this._window.maximize();
        }

        this._stack.set_visible_child_name(category);
        old.destroy();
        this._showPreferences();
    }

    _saveSetting(key, value) {
        const dir = GLib.get_user_config_dir() + "/fedy";

        this._settings[key] = value;

        try {
            GLib.mkdir_with_parents(dir, 0o700);
            GLib.file_set_contents(dir + "/settings.json", JSON.stringify(this._settings));
        } catch (e) {
            print("Failed to save the settings: " + e.message);
        }
    }

    // GTK 3 does not follow the desktop's dark style on its own
    _applyStyle() {
        const settings = Gtk.Settings.get_default();
        const style = this._settings.style;
        const systemDark = this._desktop && this._desktop.get_string("color-scheme") === "prefer-dark";

        if (style === "system" && !systemDark) {
            settings.reset_property("gtk-application-prefer-dark-theme");
        } else {
            settings.gtk_application_prefer_dark_theme = style !== "light";
        }
    }

    _showPreferences() {
        const dialog = new Gtk.Dialog({
            use_header_bar: 1,
            title: _("Preferences"),
            transient_for: this._window,
            modal: true,
            default_width: Math.min(440, this._window.get_size()[0])
        });

        const row = (title, key, choices) => {
            const box = new Gtk.Box({ spacing: 12 });
            const combo = new Gtk.ComboBoxText();

            choices.forEach(([id, text]) => combo.append(id, text));
            combo.set_active_id(this._settings[key]);
            combo.connect("changed", () => {
                this._saveSetting(key, combo.get_active_id());

                if (key === "style") {
                    this._applyStyle();
                    return;
                }

                // Not from inside the signal of a widget that goes away
                GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
                    dialog.destroy();
                    this._reloadUI();
                    return false;
                });
            });

            // A new window would lose the state of a running task
            if (key === "language" && this._queue && this._queue.length) {
                combo.set_sensitive(false);
            }

            box.add(new Gtk.Label({ label: title, xalign: 0, hexpand: true }));
            box.add(combo);

            return [box];
        };

        const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 12, margin: 18 });

        box.add(this._boxedList([
            row(_("Style"), "style", [["system", _("Follow System")], ["light", _("Light")], ["dark", _("Dark")]]),
            row(_("Language"), "language", [["system", _("System Language")]].concat(LANGUAGES))
        ]));

        if (this._queue && this._queue.length) {
            const note = new Gtk.Label({
                label: _("The language can be changed when the running task has finished."),
                xalign: 0,
                wrap: true,
                max_width_chars: 40
            });

            note.get_style_context().add_class("dim-label");
            box.add(note);
        }

        dialog.get_content_area().set_border_width(0);
        dialog.get_content_area().add(box);
        dialog.connect("response", d => d.destroy());
        dialog.show_all();
    }

    // Version of the newest release in the installed changelog
    _version() {
        try {
            let [, contents] = GLib.file_get_contents(GLib.get_current_dir() + "/CHANGELOG.md");
            let match = ByteArray.toString(contents).match(/^## (\d\S*)/m);

            return match ? match[1] : "";
        } catch (e) {
            print("Failed to read the changelog: " + e.message);
            return "";
        }
    }

    _boxedList(rows) {
        let list = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE });
        let frame = new Gtk.Frame();

        list.set_header_func((row, before) => {
            if (before && !row.get_header()) {
                row.set_header(new Gtk.Separator());
            }
        });

        for (let [child, activate] of rows) {
            let row = new Gtk.ListBoxRow({ activatable: !!activate });

            child.margin = 12;
            row.add(child);
            row.activate_action = activate;
            list.add(row);
        }

        list.connect("row-activated", (box, row) => row.activate_action && row.activate_action());
        frame.add(list);

        return frame;
    }

    _showAbout() {
        let dialog = new Gtk.Dialog({
            use_header_bar: 1,
            title: fill(_("About %s"), APP_NAME),
            transient_for: this._window,
            modal: true,
            default_width: Math.min(440, this._window.get_size()[0]),
            default_height: 360
        });

        // The window keeps its name, the header bar stays empty as in GNOME
        dialog.get_header_bar().set_custom_title(new Gtk.Label());

        let box = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 18,
            margin: 18
        });

        let title = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
        try {
            // From Fedy's own directory, so it also shows when not installed
            let logo = GdkPixbuf.Pixbuf.new_from_file_at_size(GLib.get_current_dir() + "/fedy.svg", 96, 96);

            title.add(Gtk.Image.new_from_pixbuf(logo));
        } catch (e) {
            print("Failed to load the logo: " + e.message);
        }

        let name = new Gtk.Label();

        name.set_markup('<span size="xx-large" weight="bold">' + APP_NAME + "</span>");
        title.add(name);

        let version = new Gtk.Label({ label: this._version(), selectable: true, can_focus: false });

        version.get_style_context().add_class("dim-label");
        title.add(version);
        box.add(title);

        box.add(this._boxedList([[_("Full Changelog"), "/blob/master/CHANGELOG.md"],
                                       [_("Report an Issue"), "/issues"],
                                       [_("Contributors"), "/graphs/contributors"]].map(([label, path]) => {
            let row = new Gtk.Box({ spacing: 12 });

            row.add(new Gtk.Label({ label: label, xalign: 0, hexpand: true }));
            row.add(Gtk.Image.new_from_icon_name("go-next-symbolic", Gtk.IconSize.BUTTON));

            return [row, () => Gtk.show_uri_on_window(dialog, PROJECT_URL + path, Gtk.get_current_event_time())];
        })));

        let scroll = new Gtk.ScrolledWindow({ expand: true, hscrollbar_policy: Gtk.PolicyType.NEVER });

        scroll.add(box);
        dialog.get_content_area().set_border_width(0);
        dialog.get_content_area().add(scroll);
        dialog.connect("response", d => d.destroy());
        dialog.show_all();
    }

    _loadPluginsFromDir(plugindir) {
        let plugins = {};

        let dir = Gio.File.new_for_path(plugindir);

        let fileEnum;

        try {
            fileEnum = dir.enumerate_children("standard::name,standard::type",
                                              Gio.FileQueryInfoFlags.NONE, null);
        } catch (e) {
            fileEnum = null;
        }

        if (fileEnum !== null) {
            let info;

            while ((info = fileEnum.next_file(null)) !== null) {
                let name = info.get_name();

                if (/.*\.plugin$/.test(name)) {
                    let parsed = this._loadJSON(plugindir + "/" + name + "/metadata.json");

                    if (parsed && parsed.category) {
                        plugins[parsed.category] = plugins[parsed.category] || {};

                        let plugin = name.replace(/\.plugin$/, "");

                        plugins[parsed.category][plugin] = parsed;
                        plugins[parsed.category][plugin].path = plugindir + "/" + name;
                    }
                }
            }
        }

        return plugins;
    }

    _loadPlugins() {
        this._plugins = {};

        // System plugins
        let system = this._loadPluginsFromDir(GLib.get_current_dir() + "/plugins");

        // User plugins
        let user = this._loadPluginsFromDir(GLib.get_user_data_dir() + "/fedy/plugins");

        // A user plugin must not take over a system one: its scripts would run as root under the trusted label
        const systemNames = Object.keys(system).reduce((names, category) => names.concat(Object.keys(system[category])), []);

        for (let category in user) {
            for (let name of Object.keys(user[category])) {
                if (systemNames.indexOf(name) > -1) {
                    print("Ignoring user plugin " + name + ": a system plugin has that name");
                    delete user[category][name];
                }
            }
        }

        this._extendObject(this._plugins, system, user);
        this._dropForeignPlugins();
    }

    // Plugins without "arch" are offered on every processor
    _dropForeignPlugins() {
        const [, output] = GLib.spawn_command_line_sync("uname -m");
        const machine = ByteArray.toString(output).trim();

        for (let category in this._plugins) {
            for (let name of Object.keys(this._plugins[category])) {
                const arch = this._plugins[category][name].arch;

                if (Array.isArray(arch) && arch.indexOf(machine) < 0) {
                    delete this._plugins[category][name];
                }
            }

            if (!Object.keys(this._plugins[category]).length) {
                delete this._plugins[category];
            }
        }
    }

    _loadConfig() {
        this._config = {};

        // System config
        let system = this._loadJSON(GLib.get_current_dir() + "/config.json");

        // User config
        let user = this._loadJSON(GLib.get_user_data_dir() + "/fedy/config.json");

        this._extendObject(this._config, system, user);
    }
}

let app = new Application();

System.exit(app.application.run([System.programInvocationName].concat(ARGV)));

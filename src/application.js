// The application and its window
import Gio from 'gi://Gio';
import GObject from 'gi://GObject';
import GLib from 'gi://GLib';
import Gdk from 'gi://Gdk?version=4.0';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw?version=1';
import Gettext from 'gettext';
import { Backup } from './core/backup.js';
import { Plugins } from './core/plugins.js';
import { Runner } from './core/runner.js';
import { LANGUAGES, Settings } from './core/settings.js';
import { fill } from './core/text.js';
import { FedyCli } from './cli/legacy.js';

const _ = Gettext.domain("fedy").gettext;
// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

const APP_NAME = "Fedy";
const PROJECT_URL = "https://github.com/rpmfusion-infra/fedy";
// Sidebar: the entry for installed programs, the categories that change the system, and the icons
const INSTALLED = "Installed";
const SYSTEM = ["Drivers", "Themes", "Tweaks"];
const ICONS = {
    "Installed": "object-select-symbolic",
    "AI": "starred-symbolic",
    "Browsers": "web-browser-symbolic",
    "Command Line": "system-run-symbolic",
    "Communication": "chat-message-new-symbolic",
    "Development Tools": "applications-engineering-symbolic",
    "Drivers": "application-x-firmware-symbolic",
    "File Sharing": "folder-publicshare-symbolic",
    "Games": "applications-games-symbolic",
    "IDEs and Editors": "document-edit-symbolic",
    "Multimedia": "applications-multimedia-symbolic",
    "Office": "x-office-document-symbolic",
    "Remote Access": "preferences-desktop-remote-desktop-symbolic",
    "Security": "security-high-symbolic",
    "Terminals": "utilities-terminal-symbolic",
    "Themes": "preferences-desktop-appearance-symbolic",
    "Tweaks": "preferences-other-symbolic",
    "Utilities": "applications-utilities-symbolic"
};

export class Application {
    constructor() {
        this.application = new Adw.Application({
            application_id: "org.rpmfusion.fedy",
            flags: Gio.ApplicationFlags.FLAGS_NONE
        });

        this.application.connect("activate", () => this._onActivate());
        this.application.connect("startup", () => this._onStartup());

        this.cli = new FedyCli(this);
        this.backup = new Backup(this);
    }

    _buildUI() {
        this._window = new Adw.ApplicationWindow({
            application: this.application,
            title: APP_NAME,
            icon_name: "fedy",
            // The smallest size of a phone screen
            width_request: 360,
            height_request: 294
        });

        this._renderPlugins();

        const monitor = Gdk.Display.get_default().get_monitors().get_item(0);
        const area = monitor.get_geometry();

        this._window.set_default_size(Math.min(900, area.width - 40), Math.min(720, area.height - 120));
        this._window.present();

        // Hide the window if any task is running
        this._window.connect("close-request", w => {
            if (this._queue && this._queue.length) {
                w.set_visible(false);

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
        this.backup.update();
    }

    _showDialog(modal = {}, callback = () => {}) {
        const question = modal.type === "question";
        const dialog = new Adw.MessageDialog({
            modal: true,
            body: modal.text || "",
            body_use_markup: true,
            transient_for: this._window
        });

        if (question) {
            // Buttons name the action; the safe one is the default
            dialog.add_response("cancel", _("Cancel"));
            dialog.add_response("accept", modal.action || _("Continue"));
            dialog.set_response_appearance("accept", Adw.ResponseAppearance.DESTRUCTIVE);
            dialog.set_default_response("cancel");
        } else {
            dialog.add_response("cancel", _("Cancel"));
        }

        dialog.set_close_response("cancel");
        dialog.connect("response", (source, response) => {
            callback.call(this, source, response === "accept" ? Gtk.ResponseType.ACCEPT : Gtk.ResponseType.CANCEL);
        });

        dialog.present();
    }

    // The text stays as tooltip and accessible name where only the icon is shown
    _setButtonLabel(button, text, icon) {
        button.fedyLabel.set_label(text);
        button.fedyImage.set_from_icon_name(icon);
        button.set_tooltip_text(text);
        button.update_property([Gtk.AccessibleProperty.LABEL], [text]);
    }

    _createButton(plugin) {
        const button = new Gtk.Button({ sensitive: false, valign: Gtk.Align.CENTER });
        const box = new Gtk.Box({ halign: Gtk.Align.CENTER });

        button.fedyImage = new Gtk.Image();
        button.fedyLabel = new Gtk.Label();
        box.append(button.fedyImage);
        box.append(button.fedyLabel);
        button.set_child(box);
        this._setButtonLabel(button, _(plugin.scripts.exec.label), "folder-download-symbolic");

        return button;
    }

    _setButtonState(button, plugin) {
        this._checking++;
        this._getPluginStatus(plugin, (action, status) => {
            this._checking--;
            // Only programs: an applied tweak is not installed
            plugin.installed = status === 0 && plugin.scripts.exec.label === "Install";
            const icons = { Install: "folder-download-symbolic", Remove: "user-trash-symbolic",
                            Revert: "edit-undo-symbolic", Cleanup: "edit-clear-symbolic" };

            this._setButtonLabel(button, _(action.label), icons[action.label] || "emblem-system-symbolic");

            if (status === 0) {
                button.add_css_class("destructive-action");
            } else {
                button.add_css_class("suggested-action");
            }

            button.set_sensitive(!!action.command);
            this._statusChanged();
        });
    }

    // "wanted" is the label of the action to run, by default what the button shows
    _handleTask(button, spinner, plugin, wanted) {
        // Queued or running already, also from the window before a language change
        if (plugin.busy) {
            return;
        }

        plugin.busy = true;

        const shownLabel = wanted || button.fedyLabel.get_label();

        spinner.start();

        this._setButtonLabel(button, _("Working…"), "content-loading-symbolic");
        button.remove_css_class("suggested-action");
        button.remove_css_class("destructive-action");
        button.set_sensitive(false);

        // Where only icons are shown, the spinner alone marks a running task
        const hidden = this._split.bind_property("collapsed", button, "visible",
            GObject.BindingFlags.SYNC_CREATE | GObject.BindingFlags.INVERT_BOOLEAN);
        const showButton = () => {
            hidden.unbind();
            button.set_visible(true);
        };

        this._getPluginStatus(plugin, (action) => {
            // The state changed since the button was drawn: redraw, do not run the other action
            if (_(action.label) !== shownLabel) {
                plugin.busy = false;
                spinner.stop();
                showButton();
                this._setButtonState(button, plugin);

                return;
            }

            this._runPluginCommand(plugin, action.command, (pid, status) => {
                plugin.busy = false;

                const notification = Gio.Notification.new(status === 0 ? _("Task Completed") : _("Task Failed"));

                notification.set_body(fill(status === 0 ? _("%s (%s) successfully completed.") : _("%s (%s) failed."),
                                           plugin.label, _(action.label)));
                notification.set_icon(new Gio.ThemedIcon({ name: "fedy" }));

                if (status !== 0) {
                    notification.set_priority(Gio.NotificationPriority.HIGH);
                }

                // One notification per plugin, a newer result replaces the older one
                this.application.send_notification(plugin.category + "-" + plugin.label, notification);

                if (status === 0) {
                    this.backup.record(plugin, action === plugin.scripts.undo);
                }

                if (!this._window.visible && !(this._queue && this._queue.length)) {
                    this._window.close();

                    return;
                }

                spinner.stop();
                showButton();

                if (status === 0) {
                    this._setButtonLabel(button, _("Finished!"), "emblem-ok-symbolic");
                } else {
                    this._setButtonLabel(button, _("Error!"), "dialog-error-symbolic");
                }

                GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
                    this._setButtonState(button, plugin);

                    return false;
                });
            }, this._queueCommand);
        });
    }

    // GTK renders themed icons and files at the screen's scale factor
    _setIcon(image, plugin) {
        image.set_pixel_size(48);

        if (plugin.icon && Gtk.IconTheme.get_for_display(Gdk.Display.get_default()).has_icon(plugin.icon)) {
            image.set_from_icon_name(plugin.icon);
            return;
        }

        const path = plugin.icon && ["", ".svg", ".png"]
            .map(ext => plugin.path + "/" + plugin.icon + ext)
            .find(file => GLib.file_test(file, GLib.FileTest.IS_REGULAR));

        if (path) {
            image.set_from_gicon(new Gio.FileIcon({ file: Gio.File.new_for_path(path) }));
        } else {
            image.set_from_icon_name("system-run");
        }
    }

    _renderPlugins() {
        const stack = new Gtk.Stack({ transition_type: Gtk.StackTransitionType.CROSSFADE, vexpand: true });
        const categories = Object.keys(this._plugins).sort((a, b) => _(a).localeCompare(_(b)));
        const sections = [];
        const buttons = [];
        const searchentry = new Gtk.SearchEntry({ hexpand: true });
        const matches = row => (row.plugin.label + row.plugin.description).toLowerCase()
                                   .indexOf(searchentry.get_text().toLowerCase()) > -1;

        this._rows = new Map(); // by plugin folder name, for export and import
        this._checking = this._checking || 0; // status commands still running
        this._statusChanged = () => {};

        const setvisible = (plugin, row) => {
            this._runPluginCommand(plugin, plugin.scripts.show.command, (pid, status) => {
                row.set_visible(status === 0);
            }, this._executeCommand);
        };

        for (let category of categories) {
            const list = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, valign: Gtk.Align.START });

            list.add_css_class("boxed-list");

            const rows = [];
            const plugins = Object.values(this._plugins[category])
                .sort((a, b) => a.label.localeCompare(b.label));

            for (let plugin of plugins) {
                print('fedy: loading plugin ' + plugin.category + '::' + plugin.label);

                const license = (Array.isArray(plugin.license) ? plugin.license.join(", ") : plugin.license) || "";
                const row = new Adw.ActionRow({
                    title: GLib.markup_escape_text(plugin.label, -1),
                    subtitle: GLib.markup_escape_text(plugin.description, -1),
                    tooltip_text: license ? fill(_("License: %s"), license) : null
                });
                const image = new Gtk.Image();

                row.plugin = plugin;
                this._setIcon(image, plugin);
                row.add_prefix(image);

                if (plugin.scripts) {
                    if (plugin.scripts.exec) {
                        const spinner = new Gtk.Spinner();
                        const button = this._createButton(plugin);

                        buttons.push(button);
                        this._setButtonState(button, plugin);
                        button.connect("clicked", () => this._handleTask(button, spinner, plugin));

                        row.add_suffix(spinner);
                        row.add_suffix(button);
                        // Only programs: an imported list must not run or revert a tweak
                        if (plugin.scripts.exec.label === "Install") {
                            this._rows.set(GLib.path_get_basename(plugin.path).replace(/\.plugin$/, ""),
                                           { plugin, row, button, spinner });
                        }
                    }

                    if (plugin.scripts.show && plugin.scripts.show.command) {
                        setvisible(plugin, row);
                    }
                }

                list.append(row);
                rows.push(row);
            }

            // While searching, the box moves to the result page and shows its heading
            const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
            const heading = new Gtk.Label({ label: _(category), xalign: 0, visible: false });

            heading.add_css_class("heading");
            box.append(heading);
            box.append(list);

            const clamp = new Adw.Clamp({
                maximum_size: 800,
                margin_top: 12,
                margin_bottom: 12,
                margin_start: 12,
                margin_end: 12,
                child: box
            });

            sections.push({ rows, list, box, heading, clamp });

            stack.add_titled(new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER, child: clamp }),
                             category, _(category));
        }

        // Search results and installed programs of all categories, one below the other
        const results = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 18 });
        const nothing = new Gtk.Label({ label: _("No Results Found"), margin_top: 24 });

        nothing.add_css_class("dim-label");
        results.append(nothing);
        stack.add_named(new Gtk.ScrolledWindow({
            hscrollbar_policy: Gtk.PolicyType.NEVER,
            child: new Adw.Clamp({ maximum_size: 800, margin_top: 12, margin_bottom: 12,
                                   margin_start: 12, margin_end: 12, child: results })
        }), "search");

        const searchbar = new Gtk.SearchBar({ child: searchentry, key_capture_widget: this._window });

        searchbar.connect_entry(searchentry);

        // The primary menu comes first so it sits at the end of the sidebar's header bar
        const about = new Gio.SimpleAction({ name: "about" });

        about.connect("activate", () => this._showAbout());
        this.application.add_action(about);

        const preferences = new Gio.SimpleAction({ name: "preferences" });

        preferences.connect("activate", () => this._showPreferences());
        this.application.add_action(preferences);
        this.application.set_accels_for_action("app.preferences", ["<Primary>comma"]);

        for (const [name, activate] of [["export", () => this.backup.exportList()],
                                        ["import", () => this.backup.importList()]]) {
            const action = new Gio.SimpleAction({ name: name });

            action.connect("activate", activate);
            this.application.add_action(action);
        }

        const menu = new Gio.Menu();

        menu.append(_("Import Programs…"), "app.import");
        menu.append(_("Export Programs…"), "app.export");
        menu.append(_("Preferences"), "app.preferences");
        menu.append(_("Keyboard Shortcuts"), "win.show-help-overlay");
        menu.append(fill(_("About %s"), APP_NAME), "app.about");

        const menubutton = new Gtk.MenuButton({
            icon_name: "open-menu-symbolic",
            menu_model: menu,
            tooltip_text: _("Main Menu"),
            primary: true
        });

        const searchbutton = new Gtk.ToggleButton({ icon_name: "system-search-symbolic", tooltip_text: _("Search") });

        searchbutton.connect("toggled", b => searchbar.set_search_mode(b.get_active()));

        const sidebar = new Gtk.ListBox();
        // Sidebar order: what is installed, the programs, then what changes the system
        const entries = [INSTALLED, ...categories.filter(c => !SYSTEM.includes(c)),
                         ...categories.filter(c => SYSTEM.includes(c))];
        let merged = false; // the categories share one page
        const selected = () => entries[sidebar.get_selected_row().get_index()];
        const shows = row => matches(row) &&
            (searchentry.get_text() !== "" || selected() !== INSTALLED || row.plugin.installed);
        const update = () => {
            const searching = searchentry.get_text() !== "";
            const merge = searching || selected() === INSTALLED;

            if (merge !== merged) {
                merged = merge;

                for (const { box, heading, clamp } of sections) {
                    if (merge) {
                        clamp.set_child(null);
                        results.append(box);
                    } else {
                        results.remove(box);
                        clamp.set_child(box);
                        box.set_visible(true);
                    }

                    heading.set_visible(merge);
                }
            }

            sections.forEach(({ list }) => list.invalidate_filter());

            if (merge) {
                sections.forEach(({ rows, box }) => box.set_visible(rows.some(row => row.visible && shows(row))));
                nothing.set_visible(!sections.some(({ box }) => box.visible));
                nothing.set_label(searching ? _("No Results Found")
                                  : this._checking ? _("Checking…") : _("No Programs Installed"));
            }

            stack.set_visible_child_name(merge ? "search" : selected());
            contentTitle.set_title(searching ? _("Search") : _(selected()));
        };
        const search = () => {
            if (searchentry.get_text() !== "") {
                split.set_show_content(true);
            }

            update();
        };
        // Choosing a category ends the search
        const endSearch = () => {
            searchbar.set_search_mode(false);
            searchentry.set_text("");
            update();
        };

        searchentry.connect("search-changed", search);

        sidebar.add_css_class("navigation-sidebar");

        for (const name of entries) {
            const box = new Gtk.Box({ spacing: 12, margin_top: 8, margin_bottom: 8 });

            box.append(new Gtk.Image({ icon_name: ICONS[name] || "view-grid-symbolic" }));
            box.append(new Gtk.Label({ label: _(name), xalign: 0 }));
            sidebar.append(box);
        }

        sidebar.set_header_func((row, before) => {
            const group = r => r.get_index() === 0 ? null : SYSTEM.includes(entries[r.get_index()]) ? _("System") : _("Apps");

            if (group(row) && (!before || group(before) !== group(row))) {
                const header = new Gtk.Label({ label: group(row), xalign: 0, margin_start: 12,
                                               margin_top: 12, margin_bottom: 6 });

                header.add_css_class("heading");
                header.add_css_class("dim-label");
                row.set_header(header);
            } else {
                row.set_header(null);
            }
        });

        const contentTitle = new Adw.WindowTitle({ title: APP_NAME });

        const sidebarHeader = new Adw.HeaderBar({ title_widget: new Adw.WindowTitle({ title: APP_NAME }) });

        sidebarHeader.pack_end(menubutton);

        const sidebarView = new Adw.ToolbarView({
            content: new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER, child: sidebar })
        });

        sidebarView.add_top_bar(sidebarHeader);

        const contentHeader = new Adw.HeaderBar({ title_widget: contentTitle });

        contentHeader.pack_end(searchbutton);

        const contentView = new Adw.ToolbarView({ content: stack });

        contentView.add_top_bar(contentHeader);
        contentView.add_top_bar(searchbar);

        const split = new Adw.NavigationSplitView({
            sidebar: new Adw.NavigationPage({ child: sidebarView, title: APP_NAME }),
            content: new Adw.NavigationPage({ child: contentView, title: APP_NAME }),
            min_sidebar_width: 200
        });

        // Narrow windows show icons instead of button texts
        this._split = split;
        buttons.forEach(button => {
            split.bind_property("collapsed", button.fedyImage, "visible", GObject.BindingFlags.SYNC_CREATE);
            split.bind_property("collapsed", button.fedyLabel, "visible",
                GObject.BindingFlags.SYNC_CREATE | GObject.BindingFlags.INVERT_BOOLEAN);
        });

        sidebar.connect("row-activated", () => {
            endSearch();
            split.set_show_content(true);
        });
        sidebar.connect("row-selected", (box, row) => {
            if (row) {
                update();
            }
        });
        // Fedy opens on the first category, Installed is one step up
        sidebar.select_row(sidebar.get_row_at_index(entries.length > 1 ? 1 : 0));
        // The filter asks the sidebar what is selected, so it comes after the selection
        sections.forEach(({ list }) => list.set_filter_func(shows));
        this._statusChanged = () => {
            if (merged) {
                update();
            }
        };

        // Narrow windows show the categories and the list one at a time
        const breakpoint = new Adw.Breakpoint({ condition: Adw.BreakpointCondition.parse("max-width: 600px") });

        breakpoint.add_setter(split, "collapsed", true);
        this._window.add_breakpoint(breakpoint);
        this._window.set_content(split);

        this._selectCategory = name => {
            const row = sidebar.get_row_at_index(entries.indexOf(name));

            sidebar.select_row(row);
            endSearch();
            row.grab_focus(); // scrolls a long sidebar to the row
            split.set_show_content(true);
        };

        this._selectedCategory = selected;

        this._setShortcuts({ searchbar, searchentry, searchbutton, menubutton, categories: entries });
    }

    _setShortcuts({ searchbar, searchentry, searchbutton, menubutton, categories }) {
        let addAction = (name, accels, activate) => {
            let action = new Gio.SimpleAction({ name: name });

            action.connect("activate", activate);
            this.application.add_action(action);
            this.application.set_accels_for_action("app." + name, accels);
        };

        // Closing keeps running tasks alive, see close-request
        addAction("quit", ["<Primary>q", "<Primary>w"], () => this._window.close());
        addAction("search", ["<Primary>f"], () => searchbutton.set_active(!searchbutton.get_active()));
        addAction("menu", ["F10"], () => menubutton.popup());

        categories.slice(0, 9).forEach((category, i) => {
            addAction("view" + (i + 1), ["<Alt>" + (i + 1)], () => this._selectCategory(category));
        });

        const step = offset => {
            const i = categories.indexOf(this._selectedCategory()) + offset;

            this._selectCategory(categories[(i + categories.length) % categories.length]);
        };

        addAction("previous", ["<Primary>Page_Up"], () => step(-1));
        addAction("next", ["<Primary>Page_Down"], () => step(1));

        searchbar.connect("notify::search-mode-enabled",
                          () => {
                              searchbutton.set_active(searchbar.get_search_mode());

                              if (searchbar.get_search_mode()) {
                                  searchentry.grab_focus();
                              }
                          });

        this._window.set_help_overlay(this._shortcutsWindow());
        this.application.set_accels_for_action("win.show-help-overlay", ["<Primary>question"]);
    }

    _shortcutsWindow() {
        let shortcuts = [
            ["<Primary>f", _("Search")],
            ["Escape", _("End the search")],
            ["<Alt>1...9", _("Switch to a category")],
            ["<Primary>Page_Up <Primary>Page_Down", _("Previous or next category")],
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

        // GTK can only fill a shortcuts window reliably from a UI definition
        let builder = Gtk.Builder.new_from_string(
            '<interface><object class="GtkShortcutsWindow" id="shortcuts"><property name="modal">1</property>' +
            '<child><object class="GtkShortcutsSection"><property name="visible">1</property>' +
            '<property name="section-name">general</property>' +
            '<child><object class="GtkShortcutsGroup"><property name="visible">1</property>' +
            '<property name="title">' + GLib.markup_escape_text(_("General"), -1) + '</property>' + items +
            '</object></child></object></child></object></interface>', -1);

        return builder.get_object("shortcuts");
    }

    // Build a new window in the new language, keeping size, category and the open Preferences
    _reloadUI() {
        const old = this._window;
        const [width, height] = [old.get_width(), old.get_height()];
        const category = this._selectedCategory();

        this._applyLanguage();
        this._buildUI();

        this._window.set_default_size(width, height);

        if (old.is_maximized()) {
            this._window.maximize();
        }

        this._selectCategory(category);
        old.destroy();
        this._showPreferences();
    }

    _showPreferences() {
        const dialog = new Adw.PreferencesWindow({
            title: _("Preferences"),
            transient_for: this._window,
            modal: true,
            search_enabled: false,
            default_width: 440,
            default_height: 320
        });

        const row = (title, key, choices) => {
            const combo = new Adw.ComboRow({
                title: title,
                model: Gtk.StringList.new(choices.map(([, text]) => text)),
                selected: Math.max(0, choices.findIndex(([id]) => id === this._settings[key]))
            });

            combo.connect("notify::selected", () => {
                this._saveSetting(key, choices[combo.get_selected()][0]);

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

            return combo;
        };

        const group = new Adw.PreferencesGroup();
        const style = row(_("Style"), "style", [["system", _("Follow System")], ["light", _("Light")], ["dark", _("Dark")]]);
        const language = row(_("Language"), "language", [["system", _("System Language")]].concat(LANGUAGES));

        // A new window would lose the state of a running task
        if (this._queue && this._queue.length) {
            language.set_sensitive(false);
            group.set_description(_("The language can be changed when the running task has finished."));
        }

        group.add(style);
        group.add(language);
        group.add(this.backup.preferencesRow());

        const page = new Adw.PreferencesPage();

        page.add(group);
        dialog.add(page);
        dialog.present();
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

    _showAbout() {
        const dialog = new Adw.AboutWindow({
            transient_for: this._window,
            modal: true,
            application_name: APP_NAME,
            application_icon: "fedy",
            version: this._version(),
            website: PROJECT_URL,
            issue_url: PROJECT_URL + "/issues",
            license_type: Gtk.License.GPL_3_0
        });

        dialog.add_link(_("Full Changelog"), PROJECT_URL + "/blob/master/CHANGELOG.md");
        dialog.add_link(_("Contributors"), PROJECT_URL + "/graphs/contributors");
        dialog.present();
    }

}

Object.assign(Application.prototype, Settings, Plugins, Runner);

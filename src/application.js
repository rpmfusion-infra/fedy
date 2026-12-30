// The application and its window
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gdk from 'gi://Gdk?version=4.0';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw?version=1';
import { Backup } from './core/backup.js';
import { Plugins } from './core/plugins.js';
import { Runner } from './core/runner.js';
import { Settings } from './core/settings.js';
import { APP_NAME } from './core/text.js';
import { FedyCli } from './cli/legacy.js';
import { Dialogs } from './ui/dialogs.js';
import { Rows } from './ui/rows.js';
import { Window } from './ui/window.js';
import './ui/backup.js';

// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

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

    // A builder for one of the layouts in data/ui, translated into the current language
    _loadUI(name) {
        const builder = new Gtk.Builder({ translation_domain: "fedy" });

        builder.add_from_file(GLib.get_current_dir() + "/data/ui/compiled/" + name + ".ui");

        return builder;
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
}

Object.assign(Application.prototype, Settings, Plugins, Runner, Rows, Dialogs, Window);

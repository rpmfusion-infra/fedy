// Own file: the plugin configuration in the data directory is merged with the system one
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Adw from 'gi://Adw?version=1';

// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

// Own names, so each one is readable whatever the current language is
export const LANGUAGES = [["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["it", "Italiano"],
                   ["es", "Español"], ["pt", "Português"], ["ru", "Русский"], ["zh_CN", "简体中文"]];

// Methods of the application object
export const Settings = {
    // Own file: the plugin configuration in the data directory is merged with the system one
    // Read again before each use: `fedy backup` may change the file while the window is open
    _readSettings() {
        return Object.assign({ style: "system", language: "system" }, this._settings,
                             this._loadJSON(GLib.get_user_config_dir() + "/fedy/settings.json"));
    },

    _loadSettings() {
        this._settings = this._readSettings();

        // Restored for the commands of plugins
        this._systemLanguage = GLib.getenv("LANGUAGE");

        this._applyLanguage();

        this._applyStyle();
    },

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
    },

    _saveSetting(key, value) {
        const dir = GLib.get_user_config_dir() + "/fedy";

        this._settings = this._readSettings();
        this._settings[key] = value;

        try {
            GLib.mkdir_with_parents(dir, 0o700);
            // Unlike GLib.file_set_contents, keeps a symlink
            Gio.File.new_for_path(dir + "/settings.json").replace_contents(
                ByteArray.fromString(JSON.stringify(this._settings)), null, false, Gio.FileCreateFlags.NONE, null);
        } catch (e) {
            print("Failed to save the settings: " + e.message);
            return false;
        }

        return true;
    },

    _applyStyle() {
        const schemes = { light: Adw.ColorScheme.FORCE_LIGHT, dark: Adw.ColorScheme.FORCE_DARK };

        Adw.StyleManager.get_default().set_color_scheme(schemes[this._settings.style] || Adw.ColorScheme.DEFAULT);
    }
};

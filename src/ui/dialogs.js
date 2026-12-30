// Dialogs, methods of the application object
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw?version=1';
import Gettext from 'gettext';
import { LANGUAGES } from '../core/settings.js';
import { APP_NAME } from '../core/text.js';

const _ = Gettext.domain("fedy").gettext;

const PROJECT_URL = "https://github.com/rpmfusion-infra/fedy";

export const Dialogs = {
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
    },

    _showPreferences() {
        const builder = this._loadUI("preferences");
        const dialog = builder.get_object("preferences");

        dialog.set_transient_for(this._window);
        builder.get_object("language_names").splice(1, 0, LANGUAGES.map(([, name]) => name));

        // The choices are in the order of the list in the UI file
        const bind = (id, choices) => {
            const combo = builder.get_object(id);

            combo.set_selected(Math.max(0, choices.indexOf(this._settings[id])));
            combo.connect("notify::selected", () => {
                this._saveSetting(id, choices[combo.get_selected()]);

                if (id === "style") {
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

        const group = builder.get_object("group");

        bind("style", ["system", "light", "dark"]);

        const language = bind("language", ["system", ...LANGUAGES.map(([code]) => code)]);

        // A new window would lose the state of a running task
        if (this._queue && this._queue.length) {
            language.set_sensitive(false);
            group.set_description(_("The language can be changed when the running task has finished."));
        }

        group.add(this.backup.preferencesRow());
        dialog.present();
    },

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
};

// The button and icon of a program, methods of the application object
import Gio from 'gi://Gio';
import GObject from 'gi://GObject';
import GLib from 'gi://GLib';
import Gdk from 'gi://Gdk?version=4.0';
import Gtk from 'gi://Gtk?version=4.0';
import Gettext from 'gettext';
import { fill } from '../core/text.js';

const _ = Gettext.domain("fedy").gettext;

export const Rows = {
    // The text stays as tooltip and accessible name where only the icon is shown
    _setButtonLabel(button, text, icon) {
        button.fedyLabel.set_label(text);
        button.fedyImage.set_from_icon_name(icon);
        button.set_tooltip_text(text);
        button.update_property([Gtk.AccessibleProperty.LABEL], [text]);
    },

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
    },

    _setButtonState(button, plugin) {
        this._checking++;
        this._getPluginStatus(plugin, (action, status) => {
            this._checking--;
            this._showState(button, plugin, action, status);
        });
    },

    _showState(button, plugin, action, status) {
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
    },

    // "wanted" is the label of the action to run, by default what the button shows
    _handleTask(button, spinner, plugin, wanted) {
        // Queued or running already, also from the window before a language change
        if (plugin.busy) {
            return;
        }

        plugin.busy = true;

        const shownLabel = wanted || button.fedyLabel.get_label();

        // A new one each time: GTK keeps drawing or never resumes one that was hidden
        spinner.set_child(new Gtk.Spinner({ spinning: true }));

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

        this._getPluginStatus(plugin, (action, status) => {
            // The status command was not run, so neither is an action; asking again would repeat the question
            if (status === -1) {
                plugin.busy = false;
                spinner.set_child(null);
                showButton();
                this._showState(button, plugin, action, status);

                return;
            }

            // The state changed since the button was drawn: redraw, do not run the other action
            if (_(action.label) !== shownLabel) {
                plugin.busy = false;
                spinner.set_child(null);
                showButton();
                this._setButtonState(button, plugin);

                return;
            }

            this._runPluginCommand(plugin, action.command, (pid, status) => {
                plugin.busy = false;

                // -1: declined in the dialog, so nothing ran and nothing failed
                if (status !== -1) {
                    const notification = Gio.Notification.new(status === 0 ? _("Task Completed") : _("Task Failed"));

                    notification.set_body(fill(status === 0 ? _("%s (%s) successfully completed.") : _("%s (%s) failed."),
                                               plugin.label, _(action.label)));
                    notification.set_icon(new Gio.ThemedIcon({ name: "fedy" }));

                    if (status !== 0) {
                        notification.set_priority(Gio.NotificationPriority.HIGH);
                    }

                    // One notification per plugin, a newer result replaces the older one
                    this.application.send_notification(plugin.category + "-" + plugin.label, notification);
                }

                // The window comes back, or closing it would take the error message along
                if (status === 0 && !this.backup.record(plugin, action === plugin.scripts.undo)) {
                    this._window.present();
                }

                if (!this._window.visible && !(this._queue && this._queue.length)) {
                    this._window.close();

                    return;
                }

                spinner.set_child(null);
                showButton();

                if (status === -1) {
                    this._setButtonState(button, plugin);
                    return;
                }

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
    },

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
};

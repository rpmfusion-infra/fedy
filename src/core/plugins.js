// Reading the plugins and the configuration
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

// shortcut: legacy module, TextDecoder needs gjs 1.70 and EL 9 has 1.68
const ByteArray = imports.byteArray;

// Methods of the application object
export const Plugins = {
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
                // JSON can carry "__proto__" as a key, which would write into Object.prototype
                if (objs[i].hasOwnProperty(o) && o !== "__proto__") {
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
    },

    _loadJSON(path) {
        let parsed;

        let file = Gio.File.new_for_path(path);

        if (file.query_exists(null)) {
            try {
                // Not by the reported size, which is 0 for a pipe
                let [, data] = file.load_contents(null);
                let content = (data instanceof Uint8Array) ? ByteArray.toString(data) : data.toString();
                parsed = JSON.parse(content);
            } catch (e) {
                print("Error loading file " + file.get_path() + " : " + e.message);
            }
        }

        return parsed;
    },

    // The window and the terminal commands use these as text without further checks
    _validPlugin({ label, description, category, icon, scripts }) {
        const text = value => typeof value === "string" && value !== "";
        const optional = value => value === undefined || typeof value === "string";
        const { exec, undo, status, show } = scripts || {};

        return [label, description, category].every(text) && optional(icon) &&
            !!exec && text(exec.label) && text(exec.command) &&
            (!undo || text(undo.label) && text(undo.command)) &&
            optional((status || {}).command) && optional((show || {}).command);
    },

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

                    if (parsed && parsed.category && parsed.category !== "__proto__") {
                        if (!this._validPlugin(parsed)) {
                            print("Ignoring plugin " + name + ": a required field is missing or is not text");
                            continue;
                        }

                        plugins[parsed.category] = plugins[parsed.category] || {};

                        let plugin = name.replace(/\.plugin$/, "");

                        plugins[parsed.category][plugin] = parsed;
                        plugins[parsed.category][plugin].path = plugindir + "/" + name;
                    }
                }
            }
        }

        return plugins;
    },

    _loadPlugins() {
        this._plugins = {};

        // System plugins
        let system = this._loadPluginsFromDir(GLib.get_current_dir() + "/plugins");

        // User plugins
        let user = this._loadPluginsFromDir(GLib.get_user_data_dir() + "/fedy/plugins");

        // A user plugin must not take over a system one: its scripts would run as root under the trusted label
        const systemNames = Object.keys(system).reduce((names, category) => names.concat(Object.keys(system[category])), []);
        const systemLabels = Object.values(system).reduce((labels, category) => labels.concat(Object.values(category).map(plugin => plugin.label)), []);

        for (let category in user) {
            for (let name of Object.keys(user[category])) {
                if (systemNames.indexOf(name) > -1) {
                    print("Ignoring user plugin " + name + ": a system plugin has that name");
                    delete user[category][name];
                } else if (systemLabels.includes(user[category][name].label)) {
                    print("Ignoring user plugin " + name + ": a system plugin has that label");
                    delete user[category][name];
                } else {
                    // Labels can look alike, so the window says where a plugin comes from
                    user[category][name].user = true;
                }
            }
        }

        this._extendObject(this._plugins, system, user);
        this._dropForeignPlugins();
    },

    // Plugins without "arch" are offered on every processor, without "distro" on Fedora and Enterprise Linux
    _dropForeignPlugins() {
        const [, output] = GLib.spawn_command_line_sync("uname -m");
        const machine = ByteArray.toString(output).trim();
        const family = [GLib.get_os_info("ID"), ...(GLib.get_os_info("ID_LIKE") || "").split(" ")];
        const distro = ["rhel", "centos", "ol"].some(id => family.includes(id))
            ? "el" + (GLib.get_os_info("VERSION_ID") || "").split(".")[0] : "fedora";

        for (let category in this._plugins) {
            for (let name of Object.keys(this._plugins[category])) {
                const { arch, distro: distros } = this._plugins[category][name];

                if (Array.isArray(arch) && !arch.includes(machine) ||
                    Array.isArray(distros) && !distros.includes(distro)) {
                    delete this._plugins[category][name];
                }
            }

            if (!Object.keys(this._plugins[category]).length) {
                delete this._plugins[category];
            }
        }
    },

    _loadConfig() {
        this._config = {};

        // System config
        let system = this._loadJSON(GLib.get_current_dir() + "/config.json");

        // User config
        let user = this._loadJSON(GLib.get_user_data_dir() + "/fedy/config.json");

        this._extendObject(this._config, system, user);
    }
};

import GLib from 'gi://GLib';
import { Option } from './option.js';
import { PluginRepository } from '../core/repository.js';

const
    FedyOption = {
        LIST: new Option("list", GLib.OptionArg.NONE, "List available plugins", null, false),
        ONELINE: new Option("oneline", GLib.OptionArg.NONE, "Render each plugin description on one line", null, false),
        STATUS: new Option("status", GLib.OptionArg.STRING_ARRAY, "Report plugin status", "<plugin>", true),
        ADD: new Option("add", GLib.OptionArg.STRING_ARRAY, "Add a plugin", "<plugin>", true),
        REMOVE: new Option("remove", GLib.OptionArg.STRING_ARRAY, "Remove a plugin", "<plugin>", true),
        FORCE: new Option("force", GLib.OptionArg.NONE, "Force plugins action", null, false)
    },
    FedyOptions = [
        FedyOption.LIST,
        FedyOption.ONELINE,
        FedyOption.STATUS,
        FedyOption.ADD,
        FedyOption.REMOVE,
        FedyOption.FORCE
    ];


export class PluginAction {
    constructor(option, plugin, forced) {
        this.option = option;
        this.plugin = plugin;
        this.forced = forced;
    }

    actionLabel() {
        return this.option.name.charAt(0).toUpperCase() + this.option.name.substr(1);
    }

    pluginLabel() {
        return (this.isPluginUnknown()) ? this.plugin.name : this.plugin.label;
    }

    isCommand() {
        return !this.isPluginUnknown() && !this.isStatus();
    }

    isPluginUnknown() {
        return typeof this.plugin.label === "undefined";
    }

    isStatus() {
        return FedyOption.STATUS.match(this.option.name);
    }
};

export class FedyCli {
    constructor(fedy) {
        FedyOptions.forEach(option => option.registerIn(fedy.application));

        this.fedy = fedy;

        if (typeof fedy.application.set_option_context_summary !== "undefined") {
            fedy.application.set_option_context_parameter_string("");
            fedy.application.set_option_context_description("");
            fedy.application.set_option_context_summary(
                "  fedy gui\n" +
                "  fedy <command>, see: fedy help\n" +
                "  fedy --list [--oneline]\n" +
                "  fedy [--force] [--status <plugin>]... [--remove <plugin>]... [--add <plugin>]..."
            );
        }

        this.fedy.application.connect("handle_local_options", (application, options) => this._onOptions(application, options));
    }

    _onOptions(application, options) {
        if (!this._isCliOptions(options)) {
            return -1;
        }

        this.pluginRepository = new PluginRepository(this.fedy);

        if (FedyOption.ADD.in(options) && FedyOption.REMOVE.in(options)) {
            const removed = FedyOption.REMOVE.parameters(options);
            const both = FedyOption.ADD.parameters(options).filter(name => removed.indexOf(name) > -1);
            if (both.length) {
                print(`✗ Cannot add and remove in one run: ${both.join(", ")}`);
                return 1;
            }
        }

        let status = 0;
        const loop = GLib.MainLoop.new(null, false);
        const promiseOfReports = (FedyOption.LIST.in(options)) ?
            Promise.all(this._promiseOfCategoryReports(options)) :
            this._promiseOfActionReports(options);

        promiseOfReports
            .then(reports => {
                this._printReports(reports);
                // a failed action reports with a cross or, on an exception, not at all
                status = reports.some(report => !report || report.startsWith("✗")) ? 1 : 0;
            })
            .catch(e => {
                logError(e);
                status = 1;
            })
            .then(() => loop.quit());

        loop.run();

        return status;
    }

    // One "add" or "remove" for the commands of commands.js, resolves to the report line
    act(name, plugin, forced) {
        const option = name === "add" ? FedyOption.ADD : FedyOption.REMOVE;

        return this._promiseOfActionReport(new PluginAction(option, plugin, forced));
    }

    _isCliOptions(options) {
        return FedyOptions.some(option => option.in(options));
    }

    _promiseOfCategoryReports(options) {
        const oneline = FedyOption.ONELINE.in(options);
        return this.pluginRepository
            .listCategories()
            .map(category => {
                const promiseOfPluginsWithStatuses = this.pluginRepository
                    .listByCategory(category)
                    .map(plugin => this.pluginRepository
                        .promiseOfShown(plugin)
                        .then(shown => shown && this.pluginRepository
                            .promiseOfPluginStatus(plugin)
                            .then(pluginStatus => [ plugin, pluginStatus ])));

                return Promise
                    .all(promiseOfPluginsWithStatuses)
                    .then(entries => entries.filter(Boolean))
                    .then(pluginsWithStatuses => this._buildCategoryReport(category, pluginsWithStatuses, oneline));
            });
    }

    _buildCategoryReport(category, pluginsWithStatuses, oneline) {
        let report = `Category: ${category}\n`;
        pluginsWithStatuses.forEach(([ plugin, pluginStatus ]) => {
            report += this._buildPluginReport(plugin, pluginStatus, oneline);
        });
        report += "\n";
        return report;
    }

    _buildPluginReport(plugin, pluginStatus, oneline) {
        const statusCharacter = pluginStatus.isPluginEnable() ? "✓" : "✗",
            onelineReport = `${statusCharacter} [${plugin.name}] ${plugin.label}\n`,
            license = (typeof plugin.license !== "undefined") ? `  (${plugin.license})\n` : "";
        return (oneline) ? onelineReport : `${onelineReport}  ${plugin.description}\n${license}`;
    }

    _promiseOfActionReports(options) {
        const forced = FedyOption.FORCE.in(options);
        return [FedyOption.STATUS, FedyOption.REMOVE, FedyOption.ADD]
            .filter(option => option.in(options))
            .flatMap(option => this._pluginActions(options, option, forced))
            .reduce((previous, action) => previous.then(reports =>
                this._promiseOfActionReport(action).then(report => reports.concat(report))), Promise.resolve([]));
    }

    _pluginActions(options, option, forced) {
        return option
            .parameters(options)
            .map(pluginName => {
                let plugin = this.pluginRepository.getByName(pluginName);
                return new PluginAction(option, plugin, forced);
            });
    }

    _promiseOfActionReport(pluginAction) {
        // A hidden program cannot be added; status and removal of an earlier install still work
        const shown = FedyOption.ADD.match(pluginAction.option.name) && !pluginAction.isPluginUnknown()
            ? this.pluginRepository.promiseOfShown(pluginAction.plugin) : Promise.resolve(true);

        return shown
            .then(visible => {
                if (!visible) {
                    pluginAction.plugin = { name: pluginAction.plugin.name };
                }

                return this.pluginRepository.promiseOfPluginStatus(pluginAction.plugin);
            })
            .then(pluginStatus => {
                if (!pluginAction.isPluginUnknown() && this._isAlreadyApplied(pluginAction, pluginStatus)) {
                    this._record(pluginAction);
                }

                if (!this._isCommandRequired(pluginAction, pluginStatus)) {
                    return this._buildReport(pluginAction, pluginStatus, 0);
                }

                return this.pluginRepository
                    .promiseOfCommandStatus(pluginAction.plugin.path, pluginStatus.action.command)
                    .then(commandStatusCode => {
                        if (commandStatusCode === 0) {
                            this._record(pluginAction);
                        }

                        return this._buildReport(pluginAction, pluginStatus, commandStatusCode);
                    });
            })
            .catch(e => logError(e));
    }

    // Keeps the automatic backup right for programs added or removed here
    _record(pluginAction) {
        this.fedy.backup.record(pluginAction.plugin, FedyOption.REMOVE.match(pluginAction.option.name));
    }

    _buildReport(pluginAction, pluginStatus, commandStatusCode) {
        const actionLabel = pluginAction.actionLabel(),
            reportPrefix = `${actionLabel} of '${pluginAction.pluginLabel()}'`;

        let report;
        if (pluginAction.isPluginUnknown()) {
            report = `✗ ${reportPrefix} fail: plugin name unknown`;
        } else if (pluginStatus.code === -1) {
            report = `✗ ${reportPrefix} aborted: its status command was not run`;
        } else if (pluginAction.isStatus()) {
            report = `✓ ${reportPrefix} ${(pluginStatus.isPluginEnable()) ? "enabled" : "disabled"}`;
        } else if (this._isAlreadyApplied(pluginAction, pluginStatus)) {
            report = `✓ ${reportPrefix} already done`;
        } else if (pluginStatus.isMalicious && !pluginAction.forced) {
            report = `✗ ${reportPrefix} aborted: the plugin is trying to ` +
                `run the command '${pluginStatus.maliciousPart}' ` +
                `which might ${pluginStatus.maliciousDescription}. To run it anyway: fedy ${FedyOption.REMOVE.match(pluginAction.option.name) ? "remove" : "install"} ` +
                `--force ${pluginAction.plugin.name}`;
        } else if (commandStatusCode === 0) {
            report = `✓ ${reportPrefix} (${pluginStatus.action.label}) successfully completed`;
        } else {
            report = `✗ ${reportPrefix} (${pluginStatus.action.label}) failed`;
        }

        return report;
    }

    _isCommandRequired(pluginAction, pluginStatus) {
        const isAlreadyApplied = this._isAlreadyApplied(pluginAction, pluginStatus);
        return !isAlreadyApplied && pluginAction.isCommand() && pluginStatus.code !== -1 && (!pluginStatus.isMalicious || pluginAction.forced);
    }

    _isAlreadyApplied(pluginAction, pluginStatus) {
        switch (pluginAction.option.name) {
        case FedyOption.ADD.name:
            return pluginStatus.code === 0;
        case FedyOption.REMOVE.name:
            return pluginStatus.code !== 0 && pluginStatus.code !== -1;
        default:
            return false;
        }
    }

    _printReports(reports) {
        print();
        print("-------");
        reports.forEach(report => {
            print(report);
        });
    }

};

import System from 'system';

import { Application } from './application.js';
import { Commands } from './cli/commands.js';

const app = new Application();

// "gui" opens the window (--gui is its name in 6.5.0). Other words are commands and, like a bare "fedy", need none
const gui = ARGV[0] === "gui" || ARGV[0] === "--gui";

const options = !gui && (ARGV[0] || "").startsWith("-");
// Each of the old options takes at most one value; a further word would be dropped without a message
const stray = options &&
    ARGV.find((arg, i) => !arg.startsWith("-") && !/^(--(add|remove|status)|-[a-z]*[ars][a-z]*)$/.test(ARGV[i - 1]));

if (stray) {
    print("✗ Unexpected argument \"" + stray + "\". See: fedy help");
    System.exit(2);
}

System.exit(!gui && !options
    ? new Commands(app).run(ARGV.length ? ARGV : ["help"])
    : app.application.run([System.programInvocationName].concat(gui ? ARGV.slice(1) : ARGV)));

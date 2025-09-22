"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const git_1 = require("./git");
const testRunner_1 = require("./testRunner");
const banner_1 = require("./banner");
function activate(context) {
    const banner = new banner_1.CelebrationBanner(context);
    // Register command for manual banner testing
    const showBannerCommand = vscode.commands.registerCommand('darksouls-celebration.showBanner', () => {
        banner.showBanner('Manual Test', 'darkSouls');
    });
    context.subscriptions.push(showBannerCommand);
    // Initialize git event detection
    const gitExtension = new git_1.GitExtension(banner);
    gitExtension.activate(context);
    // Initialize test event detection
    const testRunner = new testRunner_1.TestRunner(banner);
    testRunner.activate(context);
}
exports.activate = activate;
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map
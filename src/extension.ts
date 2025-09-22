import * as vscode from 'vscode';
import { GitExtension } from './git';
import { TestRunner } from './testRunner';
import { CelebrationBanner } from './banner';

export function activate(context: vscode.ExtensionContext) {
    const banner = new CelebrationBanner(context);

    // Register command for manual banner testing
    const showBannerCommand = vscode.commands.registerCommand('darksouls-celebration.showBanner', () => {
        banner.showBanner('Manual Test', 'darkSouls');
    });

    context.subscriptions.push(showBannerCommand);

    // Initialize git event detection
    const gitExtension = new GitExtension(banner);
    gitExtension.activate(context);

    // Initialize test event detection
    const testRunner = new TestRunner(banner);
    testRunner.activate(context);
}

export function deactivate() {}
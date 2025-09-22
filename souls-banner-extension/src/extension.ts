import * as vscode from 'vscode';
import { BannerManager } from './bannerManager';
import { GitWatcher } from './gitWatcher';
import { TestWatcher } from './testWatcher';
import { SoundManager } from './soundManager';

let bannerManager: BannerManager;
let gitWatcher: GitWatcher;
let testWatcher: TestWatcher;
let soundManager: SoundManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('Souls Banner extension is now active!');

    // Initialize managers
    soundManager = new SoundManager(context);
    bannerManager = new BannerManager(context, soundManager);
    gitWatcher = new GitWatcher(bannerManager);
    testWatcher = new TestWatcher(bannerManager);

    // Start watching for events
    gitWatcher.startWatching();
    testWatcher.startWatching();

    // Register test commands for manual testing
    const testBannerCommand = vscode.commands.registerCommand('souls-banner.testBanner', () => {
        bannerManager.showBanner('VICTORY ACHIEVED', 'commit');
    });

    const testCommitCommand = vscode.commands.registerCommand('souls-banner.testCommit', () => {
        const config = vscode.workspace.getConfiguration('souls-banner');
        const customMessages = config.get('customMessages', {
            commit: 'CODE COMMITTED',
            pr: 'PULL REQUEST OPENED',
            test: 'TESTS PASSED'
        });
        bannerManager.showBanner(customMessages.commit, 'commit');
    });

    const testPRCommand = vscode.commands.registerCommand('souls-banner.testPR', () => {
        const config = vscode.workspace.getConfiguration('souls-banner');
        const customMessages = config.get('customMessages', {
            commit: 'CODE COMMITTED',
            pr: 'PULL REQUEST OPENED',
            test: 'TESTS PASSED'
        });
        bannerManager.showBanner(customMessages.pr, 'pr');
    });

    const testTestsCommand = vscode.commands.registerCommand('souls-banner.testTests', () => {
        const config = vscode.workspace.getConfiguration('souls-banner');
        const customMessages = config.get('customMessages', {
            commit: 'CODE COMMITTED',
            pr: 'PULL REQUEST OPENED',
            test: 'TESTS PASSED'
        });
        bannerManager.showBanner(customMessages.test, 'test');
    });

    context.subscriptions.push(
        testBannerCommand,
        testCommitCommand,
        testPRCommand,
        testTestsCommand,
        gitWatcher,
        testWatcher,
        bannerManager
    );
}

export function deactivate() {
    if (gitWatcher) {
        gitWatcher.dispose();
    }
    if (testWatcher) {
        testWatcher.dispose();
    }
    if (bannerManager) {
        bannerManager.dispose();
    }
}
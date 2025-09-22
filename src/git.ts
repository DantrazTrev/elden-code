import * as vscode from 'vscode';
import { CelebrationBanner } from './banner';

export class GitExtension {
    private banner: CelebrationBanner;
    private gitExtension: vscode.Extension<any> | undefined;
    private gitAPI: any;

    constructor(banner: CelebrationBanner) {
        this.banner = banner;
    }

    activate(context: vscode.ExtensionContext) {
        // Get git extension
        this.gitExtension = vscode.extensions.getExtension('vscode.git');
        if (this.gitExtension) {
            this.gitAPI = this.gitExtension.exports.getAPI(1);

            // Listen for git events
            this.setupGitEventListeners(context);
        }
    }

    private setupGitEventListeners(context: vscode.ExtensionContext) {
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        const enabledEvents = config.get<string[]>('enabledEvents', ['commit', 'pullRequest']);

        if (enabledEvents.includes('commit')) {
            // Listen for commit events
            this.gitAPI.onDidCommit((commit: any) => {
                this.banner.showBanner('Code Committed', 'darkSouls');
            });
        }

        if (enabledEvents.includes('pullRequest')) {
            // Listen for PR events
            this.gitAPI.onDidOpenRepository((repository: any) => {
                // This is a simplified approach - in a real extension you'd need to
                // monitor for PR creation more specifically
                const disposable = vscode.workspace.onDidChangeTextDocument((event) => {
                    if (event.document.fileName.includes('.git/')) {
                        // Check if this might be a PR-related file
                        this.checkForPRCreation();
                    }
                });
                context.subscriptions.push(disposable);
            });
        }
    }

    private checkForPRCreation() {
        // Simplified PR detection - in practice you'd want to use GitHub/GitLab APIs
        // or monitor specific git commands
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        if (config.get<boolean>('enabledEvents', true)) {
            this.banner.showBanner('Pull Request Opened', 'eldenRing');
        }
    }
}
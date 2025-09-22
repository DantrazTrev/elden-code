"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GitExtension = void 0;
const vscode = require("vscode");
class GitExtension {
    constructor(banner) {
        this.banner = banner;
    }
    activate(context) {
        // Get git extension
        this.gitExtension = vscode.extensions.getExtension('vscode.git');
        if (this.gitExtension) {
            this.gitAPI = this.gitExtension.exports.getAPI(1);
            // Listen for git events
            this.setupGitEventListeners(context);
        }
    }
    setupGitEventListeners(context) {
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        const enabledEvents = config.get('enabledEvents', ['commit', 'pullRequest']);
        if (enabledEvents.includes('commit')) {
            // Listen for commit events
            this.gitAPI.onDidCommit((commit) => {
                this.banner.showBanner('Code Committed', 'darkSouls');
            });
        }
        if (enabledEvents.includes('pullRequest')) {
            // Listen for PR events
            this.gitAPI.onDidOpenRepository((repository) => {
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
    checkForPRCreation() {
        // Simplified PR detection - in practice you'd want to use GitHub/GitLab APIs
        // or monitor specific git commands
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        if (config.get('enabledEvents', true)) {
            this.banner.showBanner('Pull Request Opened', 'eldenRing');
        }
    }
}
exports.GitExtension = GitExtension;
//# sourceMappingURL=git.js.map
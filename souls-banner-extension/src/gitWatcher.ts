import * as vscode from 'vscode';
import { BannerManager } from './bannerManager';
import * as fs from 'fs';
import * as path from 'path';

export class GitWatcher implements vscode.Disposable {
    private bannerManager: BannerManager;
    private disposables: vscode.Disposable[] = [];
    private lastCommitHash: string | undefined;
    private gitExtension: any;
    private fileWatcher: vscode.FileSystemWatcher | undefined;

    constructor(bannerManager: BannerManager) {
        this.bannerManager = bannerManager;
    }

    public startWatching() {
        // Get git extension
        const gitExtension = vscode.extensions.getExtension('vscode.git');
        if (gitExtension) {
            gitExtension.activate().then(() => {
                this.gitExtension = gitExtension.exports;
                this.setupGitWatchers();
            });
        }

        // Watch for git operations via file system
        this.watchGitFiles();

        // Listen to save events that might trigger commits
        const onDidSave = vscode.workspace.onDidSaveTextDocument((document) => {
            // Check if a commit might have happened
            setTimeout(() => {
                this.checkForNewCommit();
            }, 1000);
        });
        this.disposables.push(onDidSave);

        // Listen to terminal commands for PR detection
        this.watchTerminalForPR();
    }

    private setupGitWatchers() {
        if (!this.gitExtension) return;

        const git = this.gitExtension.getAPI(1);
        if (!git.repositories.length) return;

        const repo = git.repositories[0];
        
        // Watch for commit changes
        if (repo.state) {
            this.lastCommitHash = repo.state.HEAD?.commit;
            
            // Listen to repository changes
            repo.state.onDidChange(() => {
                this.checkForNewCommit();
            });
        }
    }

    private watchGitFiles() {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) return;

        // Watch .git directory for changes
        const gitPath = path.join(workspaceFolders[0].uri.fsPath, '.git');
        if (fs.existsSync(gitPath)) {
            // Watch for HEAD changes (commits)
            const headPattern = new vscode.RelativePattern(workspaceFolders[0], '.git/HEAD');
            this.fileWatcher = vscode.workspace.createFileSystemWatcher(headPattern);
            
            this.fileWatcher.onDidChange(() => {
                this.checkForNewCommit();
            });

            this.disposables.push(this.fileWatcher);

            // Watch for FETCH_HEAD changes (pull requests)
            const fetchPattern = new vscode.RelativePattern(workspaceFolders[0], '.git/FETCH_HEAD');
            const fetchWatcher = vscode.workspace.createFileSystemWatcher(fetchPattern);
            
            fetchWatcher.onDidChange(() => {
                // This might indicate PR activity
                this.checkForPRActivity();
            });

            this.disposables.push(fetchWatcher);
        }
    }

    private async checkForNewCommit() {
        if (!this.gitExtension) return;

        const git = this.gitExtension.getAPI(1);
        if (!git.repositories.length) return;

        const repo = git.repositories[0];
        const currentCommit = repo.state.HEAD?.commit;

        if (currentCommit && currentCommit !== this.lastCommitHash) {
            this.lastCommitHash = currentCommit;
            
            // Get custom message from config
            const config = vscode.workspace.getConfiguration('souls-banner');
            const customMessages = config.get('customMessages', {
                commit: 'CODE COMMITTED',
                pr: 'PULL REQUEST OPENED',
                test: 'TESTS PASSED'
            });
            
            await this.bannerManager.showBanner(customMessages.commit, 'commit');
        }
    }

    private watchTerminalForPR() {
        // Watch for terminal commands that might create PRs
        vscode.window.onDidChangeActiveTerminal((terminal) => {
            if (!terminal) return;
            
            // Note: VS Code doesn't provide direct access to terminal output
            // This is a simplified approach - in production you might want to
            // integrate with GitHub/GitLab APIs
        });

        // Alternative: Watch for specific commands via tasks
        const onDidStartTask = vscode.tasks.onDidStartTask((e) => {
            const taskName = e.execution.task.name.toLowerCase();
            if (taskName.includes('pr') || taskName.includes('pull request')) {
                this.checkForPRActivity();
            }
        });
        this.disposables.push(onDidStartTask);
    }

    private async checkForPRActivity() {
        // Check if a PR was recently created
        // This is simplified - in production, integrate with GitHub/GitLab API
        const config = vscode.workspace.getConfiguration('souls-banner');
        const customMessages = config.get('customMessages', {
            commit: 'CODE COMMITTED',
            pr: 'PULL REQUEST OPENED',
            test: 'TESTS PASSED'
        });
        
        // For demonstration, we'll trigger on certain conditions
        // In production, you'd check actual PR creation via API
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders) {
            const prFile = path.join(workspaceFolders[0].uri.fsPath, '.git', 'PULL_REQUEST_TEMPLATE');
            if (fs.existsSync(prFile)) {
                await this.bannerManager.showBanner(customMessages.pr, 'pr');
            }
        }
    }

    public dispose() {
        this.disposables.forEach(d => d.dispose());
        if (this.fileWatcher) {
            this.fileWatcher.dispose();
        }
    }
}
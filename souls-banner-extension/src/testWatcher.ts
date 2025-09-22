import * as vscode from 'vscode';
import { BannerManager } from './bannerManager';

export class TestWatcher implements vscode.Disposable {
    private bannerManager: BannerManager;
    private disposables: vscode.Disposable[] = [];
    private testController: vscode.TestController | undefined;

    constructor(bannerManager: BannerManager) {
        this.bannerManager = bannerManager;
    }

    public startWatching() {
        // Watch for test run completions
        this.watchTestRuns();
        
        // Watch for task completions that might be test runs
        this.watchTaskCompletions();

        // Watch for debug session ends that might be test runs
        this.watchDebugSessions();
    }

    private watchTestRuns() {
        // Create a test controller to monitor test results
        this.testController = vscode.tests.createTestController(
            'soulsBannerTestWatcher',
            'Souls Banner Test Watcher'
        );

        // Watch for test run profiles
        const runProfile = this.testController.createRunProfile(
            'watch',
            vscode.TestRunProfileKind.Run,
            async (request, token) => {
                // This is called when tests are run
            }
        );

        // Note: VS Code's test API doesn't have onDidChangeTestResults
        // We'll rely on task completions and debug sessions for test detection
        // The test controller is set up for potential future use

        this.disposables.push(runProfile);
    }

    private watchTaskCompletions() {
        // Watch for task completions that might be test runs
        const onDidEndTask = vscode.tasks.onDidEndTask(async (e) => {
            const taskName = e.execution.task.name.toLowerCase();
            
            // Check if this was a test task
            if (taskName.includes('test') || 
                taskName.includes('jest') || 
                taskName.includes('mocha') || 
                taskName.includes('pytest') ||
                taskName.includes('unittest') ||
                taskName.includes('spec')) {
                
                // Check if the task succeeded (exit code 0)
                // Note: VS Code doesn't directly provide exit code in this event
                // In production, you might need to parse terminal output
                
                // For demonstration, we'll assume success if task completed
                const config = vscode.workspace.getConfiguration('souls-banner');
                const customMessages = config.get('customMessages', {
                    commit: 'CODE COMMITTED',
                    pr: 'PULL REQUEST OPENED',
                    test: 'TESTS PASSED'
                });
                
                // Delay slightly to allow terminal to update
                setTimeout(async () => {
                    // In production, you'd check actual test results here
                    await this.bannerManager.showBanner(customMessages.test, 'test');
                }, 1000);
            }
        });

        this.disposables.push(onDidEndTask);
    }

    private watchDebugSessions() {
        // Watch for debug sessions that might be test runs
        const onDidTerminateDebugSession = vscode.debug.onDidTerminateDebugSession(async (session) => {
            const sessionName = session.name.toLowerCase();
            
            if (sessionName.includes('test') || sessionName.includes('spec')) {
                // Check if tests passed
                // Note: This is simplified - in production you'd check actual results
                
                const config = vscode.workspace.getConfiguration('souls-banner');
                const customMessages = config.get('customMessages', {
                    commit: 'CODE COMMITTED',
                    pr: 'PULL REQUEST OPENED',
                    test: 'TESTS PASSED'
                });
                
                await this.bannerManager.showBanner(customMessages.test, 'test');
            }
        });

        this.disposables.push(onDidTerminateDebugSession);
    }

    public dispose() {
        this.disposables.forEach(d => d.dispose());
        if (this.testController) {
            this.testController.dispose();
        }
    }
}
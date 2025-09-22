import * as vscode from 'vscode';
import { CelebrationBanner } from './banner';

export class TestRunner {
    private banner: CelebrationBanner;

    constructor(banner: CelebrationBanner) {
        this.banner = banner;
    }

    activate(context: vscode.ExtensionContext) {
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        const enabledEvents = config.get<string[]>('enabledEvents', ['testsPassed']);

        if (enabledEvents.includes('testsPassed')) {
            // Listen for test results in output channels
            this.setupTestResultListener(context);
        }
    }

    private setupTestResultListener(context: vscode.ExtensionContext) {
        // Listen to output channel for test results
        const outputChannelListener = vscode.workspace.onDidChangeTextDocument((event) => {
            if (event.document.fileName.includes('output')) {
                this.checkForTestResults(event.document.getText());
            }
        });

        // Also listen to task execution results
        const taskListener = vscode.tasks.onDidEndTask((event) => {
            if (event.execution.task.name.toLowerCase().includes('test')) {
                // Check if tests passed (simplified approach)
                setTimeout(() => {
                    this.checkTestOutputChannel();
                }, 1000);
            }
        });

        context.subscriptions.push(outputChannelListener, taskListener);
    }

    private checkForTestResults(text: string) {
        const testPassedPatterns = [
            /tests? passed/gi,
            /all tests? passed/gi,
            /✓/g,
            /passed/gi
        ];

        const hasPassedTests = testPassedPatterns.some(pattern => pattern.test(text));

        if (hasPassedTests) {
            this.banner.showBanner('Tests Passed', 'eldenRing');
        }
    }

    private checkTestOutputChannel() {
        // VS Code OutputChannel doesn't have a read method
        // In a real implementation, you'd need to monitor the output differently
        // For now, we'll simulate test success detection
        console.log('Checking test output channel for results...');
    }
}
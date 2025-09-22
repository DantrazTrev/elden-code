import * as vscode from 'vscode';

type CelebrationEvent = 'commit' | 'pullRequestOpened' | 'testsPassed';

interface CelebrationSettings {
	enabledEvents: Record<CelebrationEvent, boolean>;
	messages: Record<CelebrationEvent, string>;
	durationMs: number;
	theme: 'elden' | 'dark-souls';
	sound: 'fanfare' | 'bells' | 'custom' | 'none';
	customSounds: Partial<Record<CelebrationEvent, string>>;
}

let panel: vscode.WebviewPanel | undefined;

export function activate(context: vscode.ExtensionContext) {
    const getConfig = (): CelebrationSettings => {
        const cfg = vscode.workspace.getConfiguration('celebration');
        return {
            enabledEvents: {
                commit: cfg.get<boolean>('enabledEvents.commit') ?? true,
                pullRequestOpened: cfg.get<boolean>('enabledEvents.pullRequestOpened') ?? true,
                testsPassed: cfg.get<boolean>('enabledEvents.testsPassed') ?? true,
            },
            messages: {
                commit: cfg.get<string>('messages.commit') ?? 'Code Committed',
                pullRequestOpened: cfg.get<string>('messages.pullRequestOpened') ?? 'Pull Request Opened',
                testsPassed: cfg.get<string>('messages.testsPassed') ?? 'Tests Passed',
            },
            durationMs: cfg.get<number>('durationMs') ?? 3500,
            theme: (cfg.get<string>('theme') as any) ?? 'elden',
            sound: (cfg.get<string>('sound') as any) ?? 'fanfare',
            customSounds: {
                commit: cfg.get<string>('customSounds.commit') || undefined,
                pullRequestOpened: cfg.get<string>('customSounds.pullRequestOpened') || undefined,
                testsPassed: cfg.get<string>('customSounds.testsPassed') || undefined,
            },
        };
    };

    const showBanner = async (message: string, event: CelebrationEvent) => {
        const settings = getConfig();
        const duration = Math.max(1000, Math.min(settings.durationMs, 10000));

        if (!panel) {
            panel = vscode.window.createWebviewPanel(
                'celebrationBanner',
                'Celebration',
                { viewColumn: vscode.ViewColumn.Active, preserveFocus: true },
                {
                    enableScripts: true,
                    retainContextWhenHidden: true,
                },
            );
            panel.onDidDispose(() => { panel = undefined; });
        }

        const webview = panel.webview;
        const mediaUri = vscode.Uri.joinPath(context.extensionUri, 'media');
        const html = getWebviewHtml({
            message,
            theme: settings.theme,
            sound: settings.sound,
            customAudioPath: settings.customSounds[event],
            mediaBase: webview.asWebviewUri(mediaUri).toString(),
            durationMs: duration,
        });
        panel.webview.html = html;
        panel.reveal(vscode.ViewColumn.Active, true);
    };

    const trigger = async (event: CelebrationEvent) => {
        const settings = getConfig();
        if (!settings.enabledEvents[event]) { return; }
        await showBanner(settings.messages[event], event);
    };

    // Commands for manual testing
    context.subscriptions.push(
        vscode.commands.registerCommand('celebration.showBanner', async () => {
            const settings = getConfig();
            await showBanner('Victory Achieved', 'commit');
        }),
        vscode.commands.registerCommand('celebration.simulateCommit', async () => trigger('commit')),
        vscode.commands.registerCommand('celebration.simulateTestsPassed', async () => trigger('testsPassed')),
        vscode.commands.registerCommand('celebration.simulatePROpened', async () => trigger('pullRequestOpened')),
    );

    // Git integration: detect commits via onDidRunGitCommand if available or fallback to watching HEAD ref change
    try {
        const gitExt = vscode.extensions.getExtension('vscode.git');
        if (gitExt) {
            gitExt.activate().then((ext: any) => {
                const api = ext && typeof ext.getAPI === 'function' ? ext.getAPI(1) : undefined;
                if (!api) { return; }

                // Prefer event-based detection if available
                const listener = api.onDidRunGitCommand || api.onDidRunOperation;
                if (typeof listener === 'function') {
                    const d = listener((e: any) => {
                        try {
                            const cmd = e?.command || e?.operation;
                            if (typeof cmd === 'string' && cmd.toLowerCase().includes('commit')) {
                                trigger('commit');
                            }
                        } catch {/* ignore */}
                    });
                    context.subscriptions.push(d);
                }
            }, () => undefined);
        }
    } catch {
        // best-effort
    }

    // Testing integration: on test run completion
    try {
        const testController = (vscode as any).tests;
        if (testController && testController.onDidEndTestRun) {
            context.subscriptions.push(testController.onDidEndTestRun((e: any) => {
                const passed = e && typeof e.passed === 'number' && typeof e.failed === 'number' ? (e.failed === 0 && e.passed > 0) : false;
                if (passed) { trigger('testsPassed'); }
            }));
        } else if (vscode.tests && (vscode.tests as any).onDidEndTestRun) {
            context.subscriptions.push((vscode.tests as any).onDidEndTestRun((e: any) => {
                // Newer API shape: e.results is iterable
                try {
                    let anyFailed = false;
                    let anyPassed = false;
                    for (const r of e.results ?? []) {
                        if (r.state === 2 /* Failed */) { anyFailed = true; }
                        if (r.state === 1 /* Passed */) { anyPassed = true; }
                    }
                    if (anyPassed && !anyFailed) { trigger('testsPassed'); }
                } catch {
                    // ignore
                }
            }));
        }
    } catch {
        // best-effort
    }
}

export function deactivate() {
    // noop
}

function getWebviewHtml(opts: { message: string; theme: 'elden' | 'dark-souls'; sound: 'fanfare' | 'bells' | 'custom' | 'none'; customAudioPath?: string; mediaBase: string; durationMs: number; }): string {
    const { message, theme, sound, customAudioPath, mediaBase, durationMs } = opts;
    const fontUrl = `${mediaBase}/TrajanPro.woff2`;
    const bgUrl = `${mediaBase}/${theme}-bg.jpg`;
    const fanfareUrl = `${mediaBase}/fanfare.mp3`;
    const bellsUrl = `${mediaBase}/bells.mp3`;

    const audioSrc = sound === 'custom' && customAudioPath
        ? customAudioPath
        : sound === 'bells' ? bellsUrl
        : sound === 'fanfare' ? fanfareUrl
        : '';

    const playAudioScript = audioSrc ? `
        const audio = new Audio('${escapeAttribute(audioSrc)}');
        audio.volume = 0.7;
        audio.play().catch(() => {});
    ` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${mediaBase} https: data:; media-src ${mediaBase} https: data: vscode-file:; style-src 'unsafe-inline'; font-src ${mediaBase} data:; script-src 'unsafe-inline';" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
        @font-face { font-family: 'SoulsLike'; src: url('${escapeAttribute(fontUrl)}') format('woff2'); font-display: swap; }
        html, body { height: 100%; margin: 0; }
        body { background: transparent; }
        .overlay { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.88); backdrop-filter: blur(2px); }
        .content { text-align: center; color: #e6d6a6; text-shadow: 0 2px 8px rgba(0,0,0,0.8); }
        .title { font-family: 'SoulsLike', serif; font-size: 56px; letter-spacing: 3px; animation: fadeIn 400ms ease-out, glow 1.4s ease-in-out infinite alternate; }
        .bg { position: absolute; inset: 0; background-image: url('${escapeAttribute(bgUrl)}'); background-size: cover; background-position: center; opacity: 0.2; filter: grayscale(100%) contrast(1.2); }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98) } to { opacity: 1; transform: scale(1) } }
        @keyframes fadeOut { from { opacity: 1 } to { opacity: 0 } }
        @keyframes glow { from { text-shadow: 0 0 10px rgba(230,214,166,0.4); } to { text-shadow: 0 0 24px rgba(230,214,166,0.9); } }
        .crest { position: absolute; top: 12%; width: 180px; height: 180px; opacity: 0.6; filter: drop-shadow(0 0 8px rgba(0,0,0,0.6)); }
        .footer { position: absolute; bottom: 24px; width: 100%; text-align: center; color: #bfae82; font-family: 'SoulsLike', serif; letter-spacing: 1px; font-size: 13px; opacity: 0.85; }
        .fade-away { animation: fadeOut 500ms ease-in forwards; }
    </style>
    <title>Celebration</title>
    </head>
<body>
    <div class="overlay" id="overlay">
        <div class="bg"></div>
        <img class="crest" src="${mediaBase}/crest.png" alt="crest" />
        <div class="content">
            <div class="title">${escapeHtml(message)}</div>
        </div>
        <div class="footer">Soulslike Celebration</div>
    </div>
    <script>
        ${playAudioScript}
        const overlay = document.getElementById('overlay');
        const timeout = ${durationMs};
        setTimeout(() => {
            overlay.classList.add('fade-away');
            setTimeout(() => { 
                const vscode = acquireVsCodeApi ? acquireVsCodeApi() : undefined; 
                if (vscode) vscode.postMessage({ type: 'close' });
            }, 520);
        }, timeout);
    </script>
</body>
</html>`;
}

function escapeHtml(input: string): string {
    return input.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

function escapeAttribute(input: string): string {
    return input.replace(/['"]/g, ch => ch === '"' ? '&quot;' : '&#39;');
}


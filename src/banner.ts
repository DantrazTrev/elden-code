import * as vscode from 'vscode';
import * as path from 'path';
import { AudioManager } from './audioManager';

export class CelebrationBanner {
    private context: vscode.ExtensionContext;
    private currentPanel: vscode.WebviewPanel | undefined;
    private audioManager: AudioManager;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.audioManager = new AudioManager(context);
    }

    showBanner(message: string, theme: string) {
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        const enabledEvents = config.get<string[]>('enabledEvents', ['commit', 'pullRequest', 'testsPassed']);

        // Check if the event is enabled
        const eventType = this.getEventType(message);
        if (!enabledEvents.includes(eventType)) {
            return;
        }

        // Play sound effect
        const soundName = theme === 'eldenRing' ? 'elden-ring-success' : 'dark-souls-victory';
        this.audioManager.playSound(soundName);

        // Close existing panel if open
        if (this.currentPanel) {
            this.currentPanel.dispose();
        }

        // Create new webview panel as full-screen overlay
        this.currentPanel = vscode.window.createWebviewPanel(
            'celebrationBanner',
            'Celebration!',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.file(path.join(this.context.extensionPath, 'media')),
                    vscode.Uri.file(path.join(this.context.extensionPath, 'src'))
                ],
                retainContextWhenHidden: false
            }
        );

        // Make it full-screen like
        this.currentPanel.reveal(vscode.ViewColumn.Beside, true);

        // Set HTML content
        this.currentPanel.webview.html = this.getWebviewContent(message, theme);

        // Auto-close after configured duration
        const duration = config.get<number>('bannerDuration', 4) * 1000;
        setTimeout(() => {
            if (this.currentPanel) {
                this.currentPanel.dispose();
                this.currentPanel = undefined;
            }
        }, duration);

        // Handle panel disposal
        this.currentPanel.onDidDispose(() => {
            this.currentPanel = undefined;
        }, null);
    }

    private getEventType(message: string): string {
        if (message.toLowerCase().includes('commit')) {
            return 'commit';
        } else if (message.toLowerCase().includes('pull request')) {
            return 'pullRequest';
        } else if (message.toLowerCase().includes('test')) {
            return 'testsPassed';
        }
        return 'unknown';
    }

    private getWebviewContent(message: string, theme: string): string {
        const themeClass = theme === 'eldenRing' ? 'elden-ring-theme' : 'dark-souls-theme';

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Celebration Banner</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Courier New', monospace;
            background: radial-gradient(circle at center, rgba(26, 15, 51, 0.95) 0%, rgba(15, 10, 26, 0.95) 100%);
            color: #ffd700;
            overflow: hidden;
            height: 100vh;
            width: 100vw;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: relative;
            backdrop-filter: blur(2px);
        }

        .banner-container {
            text-align: center;
            position: relative;
            z-index: 10;
            animation: bannerEntrance 1.5s ease-out;
            max-width: 90vw;
        }

        .banner-title {
            font-size: clamp(2rem, 8vw, 6rem);
            font-weight: bold;
            text-shadow:
                0 0 10px #ffd700,
                0 0 20px #ffd700,
                0 0 30px #ffd700,
                0 0 40px #ffd700;
            margin-bottom: 0.5rem;
            animation: glow 2s ease-in-out infinite alternate;
            letter-spacing: 2px;
        }

        .banner-message {
            font-size: clamp(1.2rem, 4vw, 2.5rem);
            text-shadow:
                0 0 5px #ffd700,
                0 0 10px #ffd700;
            margin-bottom: 1rem;
            animation: celebrationBounce 1s ease-in-out 0.3s both;
        }

        .banner-subtitle {
            font-size: clamp(1rem, 2.5vw, 1.8rem);
            opacity: 0.9;
            text-shadow: 0 0 3px #ffd700;
            animation: celebrationBounce 1s ease-in-out 0.6s both;
        }

        /* Dark Souls Theme */
        .dark-souls-theme {
            background: radial-gradient(circle at center, rgba(42, 24, 16, 0.95) 0%, rgba(26, 15, 8, 0.95) 100%);
        }

        .dark-souls-theme .banner-title,
        .dark-souls-theme .banner-message,
        .dark-souls-theme .banner-subtitle {
            color: #d4af37;
            text-shadow:
                0 0 10px #d4af37,
                0 0 20px #d4af37,
                0 0 30px #d4af37,
                0 0 40px #d4af37;
        }

        /* Elden Ring Theme */
        .elden-ring-theme {
            background: radial-gradient(circle at center, rgba(26, 21, 51, 0.95) 0%, rgba(15, 10, 26, 0.95) 100%);
        }

        .particles {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            animation: float 8s ease-in-out infinite;
            pointer-events: none;
            background-image:
                radial-gradient(2px 2px at 20% 30%, rgba(255, 215, 0, 0.3), transparent),
                radial-gradient(2px 2px at 40% 70%, rgba(255, 215, 0, 0.3), transparent),
                radial-gradient(1px 1px at 90% 40%, rgba(255, 215, 0, 0.3), transparent),
                radial-gradient(3px 3px at 60% 20%, rgba(255, 215, 0, 0.2), transparent);
            background-size: 200px 200px;
        }

        .dark-souls-theme .particles {
            background-image:
                radial-gradient(2px 2px at 20% 30%, rgba(212, 175, 55, 0.3), transparent),
                radial-gradient(2px 2px at 40% 70%, rgba(212, 175, 55, 0.3), transparent),
                radial-gradient(1px 1px at 90% 40%, rgba(212, 175, 55, 0.3), transparent),
                radial-gradient(3px 3px at 60% 20%, rgba(212, 175, 55, 0.2), transparent);
        }

        @keyframes bannerEntrance {
            0% {
                transform: scale(0.2) rotate(-15deg);
                opacity: 0;
            }
            60% {
                transform: scale(1.05) rotate(2deg);
                opacity: 0.9;
            }
            100% {
                transform: scale(1) rotate(0deg);
                opacity: 1;
            }
        }

        @keyframes glow {
            from {
                text-shadow:
                    0 0 10px currentColor,
                    0 0 20px currentColor,
                    0 0 30px currentColor,
                    0 0 40px currentColor;
            }
            to {
                text-shadow:
                    0 0 20px currentColor,
                    0 0 30px currentColor,
                    0 0 40px currentColor,
                    0 0 50px currentColor;
            }
        }

        @keyframes float {
            0%, 100% {
                transform: translateY(0px) rotate(0deg);
            }
            33% {
                transform: translateY(-15px) rotate(2deg);
            }
            66% {
                transform: translateY(-5px) rotate(-1deg);
            }
        }

        @keyframes celebrationBounce {
            0%, 20%, 50%, 80%, 100% {
                transform: translateY(0) scale(1);
            }
            40% {
                transform: translateY(-8px) scale(1.02);
            }
            60% {
                transform: translateY(-4px) scale(1.01);
            }
        }

        .click-to-close {
            position: absolute;
            top: 10px;
            right: 10px;
            color: rgba(255, 255, 255, 0.5);
            font-size: 0.8rem;
            cursor: pointer;
            padding: 5px;
            border-radius: 3px;
            transition: opacity 0.2s;
        }

        .click-to-close:hover {
            opacity: 1;
            background: rgba(255, 255, 255, 0.1);
        }
    </style>
</head>
<body class="${themeClass}">
    <div class="particles"></div>
    <div class="click-to-close" onclick="closeBanner()">✕</div>
    <div class="banner-container">
        <div class="banner-title">VICTORY ACHIEVED</div>
        <div class="banner-message">${this.escapeHtml(message)}</div>
        <div class="banner-subtitle">Glorious Triumph!</div>
    </div>

    <script>
        function closeBanner() {
            window.parent.postMessage({ command: 'close' }, '*');
        }

        // Auto-close after duration
        setTimeout(() => {
            closeBanner();
        }, ${vscode.workspace.getConfiguration('darksouls-celebration').get<number>('bannerDuration', 4) * 1000});

        // Add some interactive effects
        document.addEventListener('click', (e) => {
            if (e.target === document.body || e.target.classList.contains('particles')) {
                // Create a small particle effect on click
                const particle = document.createElement('div');
                particle.style.position = 'absolute';
                particle.style.left = e.clientX + 'px';
                particle.style.top = e.clientY + 'px';
                particle.style.width = '4px';
                particle.style.height = '4px';
                particle.style.background = 'radial-gradient(circle, #ffd700, transparent)';
                particle.style.borderRadius = '50%';
                particle.style.pointerEvents = 'none';
                particle.style.animation = 'particleFade 1s ease-out forwards';
                document.body.appendChild(particle);

                setTimeout(() => {
                    particle.remove();
                }, 1000);
            }
        });

        // Add particle fade animation
        const style = document.createElement('style');
        style.textContent = \`
            @keyframes particleFade {
                0% {
                    transform: scale(1) translateY(0);
                    opacity: 1;
                }
                100% {
                    transform: scale(0.1) translateY(-50px);
                    opacity: 0;
                }
            }
        \`;
        document.head.appendChild(style);
    </script>
</body>
</html>`;
    }

    private escapeHtml(text: string): string {
        // Simple HTML escaping for basic safety
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}
import * as vscode from 'vscode';
import * as path from 'path';
import { SoundManager } from './soundManager';

export class BannerManager implements vscode.Disposable {
    private panel: vscode.WebviewPanel | undefined;
    private context: vscode.ExtensionContext;
    private soundManager: SoundManager;

    constructor(context: vscode.ExtensionContext, soundManager: SoundManager) {
        this.context = context;
        this.soundManager = soundManager;
    }

    public async showBanner(message: string, type: 'commit' | 'pr' | 'test') {
        const config = vscode.workspace.getConfiguration('souls-banner');
        
        // Check if banner is enabled for this type
        if (type === 'commit' && !config.get('enableCommitBanner', true)) return;
        if (type === 'pr' && !config.get('enablePRBanner', true)) return;
        if (type === 'test' && !config.get('enableTestBanner', true)) return;

        // Get theme and duration
        const theme = config.get('theme', 'darkSouls');
        const duration = config.get('bannerDuration', 4000);

        // Create or reveal webview panel
        if (this.panel) {
            this.panel.reveal();
        } else {
            this.panel = vscode.window.createWebviewPanel(
                'soulsBanner',
                'Souls Banner',
                vscode.ViewColumn.One,
                {
                    enableScripts: true,
                    retainContextWhenHidden: false,
                    localResourceRoots: [
                        vscode.Uri.file(path.join(this.context.extensionPath, 'media'))
                    ]
                }
            );

            this.panel.onDidDispose(() => {
                this.panel = undefined;
            });
        }

        // Play sound effect
        await this.soundManager.playSound(type, theme);

        // Set webview content
        this.panel.webview.html = this.getWebviewContent(message, type, theme, duration);

        // Auto-close after duration
        setTimeout(() => {
            if (this.panel) {
                this.panel.dispose();
                this.panel = undefined;
            }
        }, duration);
    }

    private getWebviewContent(message: string, type: string, theme: string, duration: number): string {
        const mediaPath = vscode.Uri.file(path.join(this.context.extensionPath, 'media'));
        const mediaUri = this.panel!.webview.asWebviewUri(mediaPath);

        const themeClass = theme === 'eldenRing' ? 'elden-ring' : 'dark-souls';
        const typeClass = `banner-${type}`;

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Souls Banner</title>
            <style>
                @font-face {
                    font-family: 'Souls';
                    src: url('${mediaUri}/fonts/souls-font.woff2') format('woff2');
                    font-weight: normal;
                    font-style: normal;
                }

                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                body {
                    width: 100vw;
                    height: 100vh;
                    overflow: hidden;
                    background: #000;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-family: 'Souls', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.95) 100%);
                    animation: fadeIn 0.5s ease-in;
                    z-index: 1;
                }

                .banner-container {
                    position: relative;
                    z-index: 2;
                    text-align: center;
                    animation: scaleIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                }

                .banner-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 150%;
                    height: 150%;
                    background: radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%);
                    filter: blur(40px);
                    animation: pulse 2s infinite;
                    z-index: -1;
                }

                .dark-souls .banner-glow {
                    background: radial-gradient(circle, rgba(255, 140, 0, 0.4) 0%, transparent 70%);
                }

                .elden-ring .banner-glow {
                    background: radial-gradient(circle, rgba(218, 165, 32, 0.4) 0%, transparent 70%);
                }

                .banner-text {
                    font-size: 5rem;
                    font-weight: bold;
                    text-transform: uppercase;
                    letter-spacing: 0.2em;
                    color: #fff;
                    text-shadow: 
                        0 0 10px rgba(255, 215, 0, 0.8),
                        0 0 20px rgba(255, 215, 0, 0.6),
                        0 0 30px rgba(255, 215, 0, 0.4),
                        0 0 40px rgba(255, 215, 0, 0.2),
                        2px 2px 4px rgba(0, 0, 0, 0.8);
                    animation: textGlow 2s ease-in-out infinite alternate;
                }

                .dark-souls .banner-text {
                    color: #ffd700;
                    text-shadow: 
                        0 0 10px rgba(255, 140, 0, 0.8),
                        0 0 20px rgba(255, 140, 0, 0.6),
                        0 0 30px rgba(255, 140, 0, 0.4),
                        0 0 40px rgba(255, 140, 0, 0.2),
                        2px 2px 4px rgba(0, 0, 0, 0.8);
                }

                .elden-ring .banner-text {
                    color: #daa520;
                    text-shadow: 
                        0 0 10px rgba(218, 165, 32, 0.8),
                        0 0 20px rgba(218, 165, 32, 0.6),
                        0 0 30px rgba(218, 165, 32, 0.4),
                        0 0 40px rgba(218, 165, 32, 0.2),
                        2px 2px 4px rgba(0, 0, 0, 0.8);
                }

                .banner-subtitle {
                    font-size: 1.5rem;
                    margin-top: 1rem;
                    color: rgba(255, 255, 255, 0.8);
                    letter-spacing: 0.1em;
                    animation: fadeInUp 0.8s ease-out 0.3s both;
                }

                .particles {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 3;
                }

                .particle {
                    position: absolute;
                    width: 4px;
                    height: 4px;
                    background: rgba(255, 215, 0, 0.8);
                    border-radius: 50%;
                    animation: float 3s infinite ease-in-out;
                }

                .dark-souls .particle {
                    background: rgba(255, 140, 0, 0.8);
                }

                .elden-ring .particle {
                    background: rgba(218, 165, 32, 0.8);
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes scaleIn {
                    from {
                        transform: scale(0.3);
                        opacity: 0;
                    }
                    to {
                        transform: scale(1);
                        opacity: 1;
                    }
                }

                @keyframes pulse {
                    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
                    50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.3; }
                }

                @keyframes textGlow {
                    from { filter: brightness(1); }
                    to { filter: brightness(1.2); }
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes float {
                    0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-100vh) rotate(720deg); opacity: 0; }
                }

                .ornament {
                    position: absolute;
                    width: 200px;
                    height: 200px;
                    opacity: 0.1;
                    animation: rotate 20s linear infinite;
                }

                .ornament-top {
                    top: -100px;
                    left: 50%;
                    transform: translateX(-50%);
                }

                .ornament-bottom {
                    bottom: -100px;
                    left: 50%;
                    transform: translateX(-50%);
                }

                @keyframes rotate {
                    from { transform: translateX(-50%) rotate(0deg); }
                    to { transform: translateX(-50%) rotate(360deg); }
                }

                .banner-commit { --accent-color: #4CAF50; }
                .banner-pr { --accent-color: #2196F3; }
                .banner-test { --accent-color: #9C27B0; }
            </style>
        </head>
        <body class="${themeClass} ${typeClass}">
            <div class="overlay"></div>
            <div class="banner-container">
                <div class="banner-glow"></div>
                <svg class="ornament ornament-top" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100,10 L120,80 L190,100 L120,120 L100,190 L80,120 L10,100 L80,80 Z" 
                          fill="currentColor" opacity="0.3"/>
                </svg>
                <div class="banner-text">${message}</div>
                <div class="banner-subtitle">Achievement Unlocked</div>
                <svg class="ornament ornament-bottom" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="2" opacity="0.3"/>
                    <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="1" opacity="0.2"/>
                </svg>
            </div>
            <div class="particles" id="particles"></div>
            <script>
                // Create floating particles
                const particlesContainer = document.getElementById('particles');
                const particleCount = 20;
                
                for (let i = 0; i < particleCount; i++) {
                    const particle = document.createElement('div');
                    particle.className = 'particle';
                    particle.style.left = Math.random() * 100 + '%';
                    particle.style.animationDelay = Math.random() * 3 + 's';
                    particle.style.animationDuration = (3 + Math.random() * 2) + 's';
                    particlesContainer.appendChild(particle);
                }

                // Auto-close handling
                setTimeout(() => {
                    document.body.style.animation = 'fadeOut 0.5s ease-out forwards';
                }, ${duration - 500});
            </script>
        </body>
        </html>`;
    }

    public dispose() {
        if (this.panel) {
            this.panel.dispose();
        }
    }
}
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export class SoundManager {
    private context: vscode.ExtensionContext;
    private audioCache: Map<string, string> = new Map();

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.initializeAudioFiles();
    }

    private initializeAudioFiles() {
        // Create media directory if it doesn't exist
        const mediaPath = path.join(this.context.extensionPath, 'media', 'sounds');
        if (!fs.existsSync(mediaPath)) {
            fs.mkdirSync(mediaPath, { recursive: true });
        }

        // Generate base64 encoded sound effects
        // These are simplified sound representations
        // In production, you'd use actual Dark Souls/Elden Ring inspired audio files
        
        // Dark Souls style victory sound (simplified)
        const darkSoulsSound = this.generateSoundData('darkSouls');
        this.audioCache.set('darkSouls-commit', darkSoulsSound);
        this.audioCache.set('darkSouls-pr', darkSoulsSound);
        this.audioCache.set('darkSouls-test', darkSoulsSound);

        // Elden Ring style victory sound (simplified)
        const eldenRingSound = this.generateSoundData('eldenRing');
        this.audioCache.set('eldenRing-commit', eldenRingSound);
        this.audioCache.set('eldenRing-pr', eldenRingSound);
        this.audioCache.set('eldenRing-test', eldenRingSound);
    }

    private generateSoundData(theme: string): string {
        // This generates a simple tone as a placeholder
        // In production, you'd use actual audio files
        // For now, we'll return a data URI for a simple beep sound
        
        // Basic sine wave audio generation (simplified placeholder)
        const sampleRate = 44100;
        const duration = 1.5;
        const frequency = theme === 'eldenRing' ? 440 : 523; // A4 or C5
        const samples = sampleRate * duration;
        
        // Create a simple victory fanfare pattern
        const audioData: number[] = [];
        
        for (let i = 0; i < samples; i++) {
            const t = i / sampleRate;
            let value = 0;
            
            // Create a chord progression for victory sound
            if (t < 0.3) {
                // First note
                value = Math.sin(2 * Math.PI * frequency * t) * 0.5;
            } else if (t < 0.6) {
                // Second note (major third up)
                value = Math.sin(2 * Math.PI * frequency * 1.25 * t) * 0.5;
            } else if (t < 0.9) {
                // Third note (perfect fifth)
                value = Math.sin(2 * Math.PI * frequency * 1.5 * t) * 0.5;
            } else {
                // Final chord
                value = (
                    Math.sin(2 * Math.PI * frequency * t) * 0.3 +
                    Math.sin(2 * Math.PI * frequency * 1.25 * t) * 0.3 +
                    Math.sin(2 * Math.PI * frequency * 1.5 * t) * 0.3
                );
            }
            
            // Apply envelope
            const envelope = Math.exp(-t * 2) * (1 - t / duration);
            value *= envelope;
            
            audioData.push(value);
        }
        
        // Convert to WAV format (simplified)
        const wavData = this.createWAVData(audioData, sampleRate);
        return 'data:audio/wav;base64,' + Buffer.from(wavData).toString('base64');
    }

    private createWAVData(audioData: number[], sampleRate: number): Uint8Array {
        const length = audioData.length;
        const buffer = new ArrayBuffer(44 + length * 2);
        const view = new DataView(buffer);
        
        // WAV header
        const writeString = (offset: number, str: string) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length * 2, true);
        
        // Audio data
        let offset = 44;
        for (let i = 0; i < length; i++) {
            const sample = Math.max(-1, Math.min(1, audioData[i]));
            view.setInt16(offset, sample * 0x7FFF, true);
            offset += 2;
        }
        
        return new Uint8Array(buffer);
    }

    public async playSound(type: 'commit' | 'pr' | 'test', theme: string) {
        const config = vscode.workspace.getConfiguration('souls-banner');
        const volume = config.get<number>('soundVolume', 0.5);
        
        if (volume === 0) return;

        const soundKey = `${theme}-${type}`;
        const soundData = this.audioCache.get(soundKey);
        
        if (soundData) {
            // Create a webview to play the sound
            // Note: VS Code doesn't have a direct audio API, so we use a hidden webview
            const panel = vscode.window.createWebviewPanel(
                'soulsBannerAudio',
                'Audio Player',
                vscode.ViewColumn.One,
                {
                    enableScripts: true,
                    retainContextWhenHidden: false
                }
            );

            panel.webview.html = `<!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
            </head>
            <body style="display:none;">
                <audio id="audio" autoplay>
                    <source src="${soundData}" type="audio/wav">
                </audio>
                <script>
                    const audio = document.getElementById('audio');
                    audio.volume = ${volume};
                    audio.play().then(() => {
                        setTimeout(() => {
                            // Signal VS Code to close the panel
                            const vscode = acquireVsCodeApi();
                            vscode.postMessage({ command: 'close' });
                        }, 2000);
                    }).catch(e => console.error('Audio play failed:', e));
                </script>
            </body>
            </html>`;

            // Auto-close the audio panel after playing
            setTimeout(() => {
                panel.dispose();
            }, 2500);
        }
    }
}
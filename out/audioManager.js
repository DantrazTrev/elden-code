"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioManager = void 0;
const vscode = require("vscode");
class AudioManager {
    constructor(context) {
        this.context = context;
    }
    async playSound(soundName, volume = 0.7) {
        const config = vscode.workspace.getConfiguration('darksouls-celebration');
        if (!config.get('soundEnabled', true)) {
            return;
        }
        try {
            // VS Code extensions can't directly play audio files due to security restrictions
            // Instead, we'll show a notification with a celebration emoji
            vscode.window.showInformationMessage(`🎉 Achievement Unlocked! ${soundName.replace('-', ' ').toUpperCase()}`);
        }
        catch (error) {
            console.log('Failed to show notification:', soundName, error);
        }
    }
    dispose() {
        // No cleanup needed for this simplified implementation
    }
}
exports.AudioManager = AudioManager;
//# sourceMappingURL=audioManager.js.map
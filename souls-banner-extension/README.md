# Souls Banner - Git Victory Celebrations 🗡️⚔️

A VS Code extension that celebrates your coding victories with Dark Souls/Elden Ring inspired full-screen banners and sound effects!

## Features

- 🎮 **Full-screen celebratory banners** with Dark Souls/Elden Ring aesthetics
- 🔊 **Epic sound effects** for each achievement
- 🎯 **Automatic detection** of git events and test results
- ⚙️ **Fully customizable** messages, themes, and triggers
- ✨ **Beautiful animations** with particle effects and glowing text

## Triggers

The extension automatically shows victory banners for:

- **Code Commits** - "CODE COMMITTED" banner when you commit code
- **Pull Requests** - "PULL REQUEST OPENED" banner when creating PRs  
- **Successful Tests** - "TESTS PASSED" banner when tests complete successfully

## Installation

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X / Cmd+Shift+X)
3. Search for "Souls Banner"
4. Click Install

Or install from the command line:
```bash
code --install-extension souls-banner
```

## Usage

The extension activates automatically and monitors your git and testing activities. No manual setup required!

### Test Commands

You can manually test the banners using these commands:
- `Souls Banner: Test Banner` - Shows a test victory banner
- `Souls Banner: Test Commit Banner` - Shows the commit banner
- `Souls Banner: Test PR Banner` - Shows the pull request banner
- `Souls Banner: Test Tests Passed Banner` - Shows the tests passed banner

Access commands via Command Palette (Ctrl+Shift+P / Cmd+Shift+P)

## Configuration

Customize the extension through VS Code settings:

```json
{
  // Enable/disable specific banners
  "souls-banner.enableCommitBanner": true,
  "souls-banner.enablePRBanner": true,
  "souls-banner.enableTestBanner": true,
  
  // Banner display duration (3000-10000 ms)
  "souls-banner.bannerDuration": 4000,
  
  // Sound volume (0-1, 0 = muted)
  "souls-banner.soundVolume": 0.5,
  
  // Theme selection
  "souls-banner.theme": "darkSouls", // "darkSouls", "eldenRing", or "mixed"
  
  // Custom messages
  "souls-banner.customMessages": {
    "commit": "CODE COMMITTED",
    "pr": "PULL REQUEST OPENED",
    "test": "TESTS PASSED"
  }
}
```

## Features in Detail

### Visual Effects
- Full-screen overlay with dark gradient background
- Glowing text with pulsing animations
- Floating particle effects
- Ornamental decorations
- Theme-specific color schemes:
  - **Dark Souls**: Orange/gold tones
  - **Elden Ring**: Golden/brass tones

### Sound Effects
- Victory fanfares inspired by Souls games
- Volume control
- Theme-specific audio variations
- Automatic audio playback with banners

### Event Detection
- **Git Commits**: Monitors git HEAD changes
- **Pull Requests**: Watches for PR-related git operations
- **Test Results**: Integrates with VS Code's test API and task system

## Development

### Building from Source

```bash
# Clone the repository
git clone https://github.com/yourusername/souls-banner-extension
cd souls-banner-extension

# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Package the extension
vsce package
```

### Project Structure

```
souls-banner-extension/
├── src/
│   ├── extension.ts       # Main extension entry point
│   ├── bannerManager.ts   # Webview and banner display logic
│   ├── gitWatcher.ts      # Git event detection
│   ├── testWatcher.ts     # Test result detection
│   └── soundManager.ts    # Audio playback handling
├── media/                 # Assets (sounds, fonts)
├── package.json          # Extension manifest
└── README.md            # Documentation
```

## Troubleshooting

### Banner not appearing?
- Check that the extension is enabled in settings
- Ensure you have a git repository initialized
- Try using the test commands to verify it's working

### No sound?
- Check the `souls-banner.soundVolume` setting (should be > 0)
- Ensure your system audio is not muted
- Some environments may restrict audio playback

### Git events not detected?
- Make sure you're working in a git repository
- The VS Code Git extension must be enabled
- Try making a commit through VS Code's Source Control panel

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

### Ideas for Contribution
- Add more themes (Bloodborne, Sekiro, etc.)
- Custom achievement types
- Integration with more testing frameworks
- Additional animation styles
- Custom sound upload support

## License

MIT License - see LICENSE file for details

## Credits

Inspired by FromSoftware's Dark Souls and Elden Ring series. This extension is a fan creation and is not affiliated with FromSoftware or Bandai Namco.

## Support

If you enjoy this extension, please:
- ⭐ Star the repository
- 📝 Leave a review on the VS Code Marketplace
- 🐛 Report issues on GitHub
- 💡 Suggest new features

---

*"Praise the code!" - Every developer after a successful commit*

*May your builds be swift and your tests forever green!* 🌟
# Dark Souls Celebration Extension

A VS Code extension that celebrates your coding achievements with Dark Souls and Elden Ring inspired banners and notifications!

## Features

🎮 **Game-Inspired Celebrations**: Get triumphant banners and notifications styled after Dark Souls and Elden Ring when you:

- Make git commits
- Open pull requests
- Successfully run tests

🎨 **Visual Themes**: Choose between two epic themes:
- **Dark Souls**: Medieval fantasy styling with golden glows
- **Elden Ring**: Epic fantasy styling with golden particle effects

🎵 **Audio Notifications**: Get notified of achievements (currently shows celebration notifications)

⚙️ **Customizable**: Configure which events trigger celebrations and banner duration

## Installation

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "Dark Souls Celebration"
4. Click Install

## Usage

The extension automatically detects and celebrates:
- **Git Commits**: Shows "Code Committed" banner
- **Pull Requests**: Shows "Pull Request Opened" banner
- **Test Success**: Shows "Tests Passed" banner

### Manual Testing

You can also manually trigger a banner using the command palette:
1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "Show Celebration Banner"
3. Press Enter

## Configuration

Open VS Code settings (`Ctrl+,`) and search for "Dark Souls Celebration" to configure:

- **Enabled Events**: Choose which events trigger celebrations
- **Banner Duration**: How long the banner stays visible (1-10 seconds)
- **Sound Enabled**: Enable/disable audio notifications
- **Theme**: Choose between Dark Souls or Elden Ring styling

## Technical Details

### Event Detection

The extension uses VS Code's Git and Task APIs to detect when:
- Git commits are made
- Pull requests are created (basic detection)
- Tests pass (monitors test output patterns)

### Visual Effects

- Full-screen overlay webview with game-inspired styling
- Animated particle effects
- Glowing text with medieval/fantasy fonts
- Responsive design that works on different screen sizes

### Audio System

Due to VS Code extension security restrictions, audio is currently implemented as notification messages. In a future version, this could be enhanced with:
- Web Audio API integration
- Custom sound file support
- System sound integration

## Development

### Prerequisites

- Node.js 14+
- VS Code 1.74+

### Setup

```bash
git clone <repository-url>
cd darksouls-celebration
npm install
npm run compile
```

### Running

Press `F5` in VS Code to launch the extension in development mode.

### Project Structure

```
src/
├── extension.ts      # Main extension entry point
├── banner.ts         # Celebration banner webview
├── audioManager.ts   # Sound management
├── git.ts           # Git event detection
└── testRunner.ts    # Test result detection

media/
├── dark-souls-victory.mp3    # Dark Souls sound effect
└── elden-ring-success.mp3    # Elden Ring sound effect
```

## Contributing

Feel free to contribute by:
- Adding new celebration themes
- Improving event detection
- Adding more trigger events
- Enhancing audio capabilities

## License

MIT License - feel free to use this extension as inspiration for your own projects!

## Credits

Inspired by the epic games Dark Souls and Elden Ring by FromSoftware. This extension is created purely for fun and educational purposes.

---

*"Every accomplishment is a victory worth celebrating!"* 🏆
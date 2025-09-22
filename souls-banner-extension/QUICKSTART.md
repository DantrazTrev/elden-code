# Quick Start Guide - Souls Banner Extension

## 🚀 Getting Started

### 1. Installation for Development

```bash
# Navigate to the extension directory
cd souls-banner-extension

# Install dependencies
npm install

# Compile TypeScript
npm run compile
```

### 2. Testing the Extension

#### Method 1: Using VS Code's Extension Development Host
1. Open the extension folder in VS Code
2. Press `F5` to launch a new VS Code window with the extension loaded
3. In the new window, open any git repository
4. Use Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run:
   - `Souls Banner: Test Commit Banner`
   - `Souls Banner: Test PR Banner`
   - `Souls Banner: Test Tests Passed Banner`

#### Method 2: Package and Install Locally
```bash
# Install vsce (Visual Studio Code Extension manager)
npm install -g vsce

# Package the extension
vsce package

# Install the generated .vsix file
code --install-extension souls-banner-*.vsix
```

### 3. Triggering Real Events

#### Commit Detection
```bash
# Make a change to any file
echo "test" >> test.txt

# Commit through VS Code or terminal
git add .
git commit -m "Test commit"
```

#### Test Detection
The extension watches for:
- Tasks with "test" in the name
- Debug sessions with "test" or "spec" in the name
- Common test runner names (jest, mocha, pytest, etc.)

Run your tests as usual:
```bash
npm test
# or
jest
# or
pytest
```

### 4. Customization

Open VS Code Settings (`Ctrl+,` / `Cmd+,`) and search for "Souls Banner" to customize:

- **Theme**: Choose between Dark Souls, Elden Ring, or Mixed
- **Duration**: How long banners display (3-10 seconds)
- **Volume**: Sound effect volume (0 = muted)
- **Custom Messages**: Change the text displayed for each event
- **Enable/Disable**: Toggle specific banner types on/off

### 5. Development Workflow

#### Watch Mode
```bash
# Auto-compile on file changes
npm run watch
```

#### Debugging
1. Set breakpoints in the TypeScript files
2. Press `F5` to launch debug session
3. Trigger events in the Extension Development Host

#### Adding Custom Sounds
1. Place audio files in `media/sounds/`
2. Update `soundManager.ts` to load your custom sounds
3. Reference them in the configuration

### 6. Troubleshooting

#### Extension Not Activating?
- Check the Output panel (`View > Output`) and select "Souls Banner" from dropdown
- Ensure you're in a git repository
- Try running a test command manually

#### No Banners Appearing?
- Check extension settings are enabled
- Verify git is initialized in your workspace
- Look for errors in Developer Tools (`Help > Toggle Developer Tools`)

#### Sound Not Playing?
- Check volume setting is > 0
- Some environments restrict audio playback
- Try testing in a regular VS Code window (not Remote/Codespaces)

## 📦 Publishing (Optional)

To publish to the VS Code Marketplace:

1. Create a publisher account at https://marketplace.visualstudio.com
2. Generate a Personal Access Token
3. Login with vsce:
```bash
vsce login <publisher-name>
```
4. Publish:
```bash
vsce publish
```

## 🎮 Enjoy Your Victories!

Every commit is a boss defeated. Every test passed is a bonfire lit. 

May your code compile and your tests be green! 🔥⚔️
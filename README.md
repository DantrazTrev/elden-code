# Soulslike Celebration Banners (VS Code Extension)

Full-screen Soulslike celebration banners with sound effects when key events happen: commits, PRs, and tests passing.

## Features
- Full-screen overlay banner using Webview
- Soulslike visual theme (Elden / Dark Souls) with audio
- Auto-dismiss after 3–5 seconds (configurable)
- Hooks:
  - Commit made → "Code Committed"
  - Pull Request opened → "Pull Request Opened" (manual or via integration)
  - Tests ran successfully → "Tests Passed"
- Configurable messages, enable/disable events, theme, sounds, and custom audio paths
- Demo commands to simulate banners

## Quick Start (Dev)
1. Install deps:
```bash
npm install
```
2. Launch extension host:
- Press F5 in VS Code (Run Extension)
3. Try demo commands:
- "Celebration: Simulate Commit Banner"
- "Celebration: Simulate Tests Passed Banner"
- "Celebration: Simulate PR Opened Banner"

## Settings
- `celebration.enabledEvents.commit` (boolean)
- `celebration.enabledEvents.pullRequestOpened` (boolean)
- `celebration.enabledEvents.testsPassed` (boolean)
- `celebration.messages.commit` (string)
- `celebration.messages.pullRequestOpened` (string)
- `celebration.messages.testsPassed` (string)
- `celebration.durationMs` (number)
- `celebration.theme` ("elden" | "dark-souls")
- `celebration.sound` ("fanfare" | "bells" | "custom" | "none")
- `celebration.customSounds.commit` (path)
- `celebration.customSounds.pullRequestOpened` (path)
- `celebration.customSounds.testsPassed` (path)

## Assets
Put media assets in `media/` (see `media/README.txt`). Use properly licensed files.

## Notes on Triggers
- Commit: best-effort by intercepting `git.commit` command; external commits (CLI) may not be detected.
- PR opened: requires PR flow integration; currently provided as a demo command. You can bind to your workflow tools or use GitHub Pull Requests extension events when available.
- Tests: uses VS Code Testing API `onDidEndTestRun`; triggers when at least one test passes and none fail.

## Packaging
```bash
npm run package
```
Produces a `.vsix` to install.
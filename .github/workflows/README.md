# GitHub Workflows

## Extensions Workflow

The `extensions.yml` workflow automatically detects and lists various types of extensions in your development environment.

### What it detects:

- **VS Code/Cursor Extensions**: Lists installed extensions with versions
- **Browser Extensions**: Chrome and Firefox extensions
- **Python Packages**: Installed pip packages
- **Node.js Packages**: Global and local npm packages
- **Git Extensions**: Git hooks and aliases

### When it runs:

- On pushes to `main` and `develop` branches
- On pull requests to `main`
- Manually via workflow dispatch
- Daily at 2 AM UTC (scheduled)

### Outputs:

- **Console Output**: Real-time listing in the workflow logs
- **Artifact**: Complete extensions list saved as `extensions-list` artifact
- **PR Comments**: Automatically comments on pull requests with detected extensions
- **Summary**: GitHub Actions summary with overview

### Usage:

1. The workflow runs automatically on the specified triggers
2. Check the "Actions" tab in your repository to see results
3. Download the `extensions-list` artifact for the complete output
4. For PRs, the extensions list will be posted as a comment

### Customization:

You can modify the workflow to:
- Add detection for other types of extensions
- Change the trigger conditions
- Modify the output format
- Add additional system information
# Fix Git Init Error: "couldn't set 'HEAD'"

## Solutions to try:

### 1. Run Git as Administrator
- Right-click on your terminal/PowerShell
- Select "Run as Administrator"
- Navigate to your project directory
- Run: `git init`

### 2. Check File Permissions
- Ensure you have write permissions in the directory
- Try running: `icacls .` to check permissions

### 3. Initialize with Different Options
Try these commands in order:

```bash
# Remove any existing .git if present
rm -rf .git

# Try initializing with bare option first
git init --bare

# Or try with separate git dir
git init --separate-git-dir=.git

# Or standard init
git init
```

### 4. Check if Directory is on Network Drive
- If the directory is on a network drive, try moving it to a local drive
- Network drives can cause git issues

### 5. Disable Antivirus Temporarily
- Some antivirus software blocks git operations
- Temporarily disable and try again

### 6. Use Git Bash Instead
- If using PowerShell, try Git Bash instead
- Right-click in the folder → "Git Bash Here"
- Run: `git init`

### 7. Check Git Configuration
```bash
git config --global --list
git config --system --list
```

### 8. Reinstall Git
- If all else fails, reinstall Git
- Download from: https://git-scm.com/download/win
- During installation, ensure "Git from the command line" is selected


# Quick Setup Guide

## Step 1: Install Node.js

If Node.js is not installed:
1. Go to https://nodejs.org/
2. Download the **LTS version** (recommended)
3. Run the installer
4. **Restart your terminal/IDE** after installation

## Step 2: Verify Installation

Open a new terminal and run:
```bash
node --version
npm --version
```

Both commands should show version numbers.

## Step 3: Install Dependencies

Navigate to the project folder and run:
```bash
cd "c:\Users\kimeu\Desktop\school\final project\project rand"
npm install
```

This will install all required packages (React, Vite, etc.)

## Step 4: Run the Application

```bash
npm run dev
```

## Step 5: Open in Browser

The terminal will show a URL like:
```
➜  Local:   http://localhost:5173/
```

Open this URL in your web browser.

## Common Issues

### "npm is not recognized"
- Node.js is not installed or not in PATH
- Restart your terminal/IDE
- Reinstall Node.js if needed

### "Port 5173 already in use"
- Another app is using the port
- Close other applications
- Or change port: `npm run dev -- --port 3000`

### Dependencies fail to install
- Check internet connection
- Delete `node_modules` folder (if exists) and try again
- Run: `npm cache clean --force` then `npm install`

## Need Help?

Check the main README.md file for more details.


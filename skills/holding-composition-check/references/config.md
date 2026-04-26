# Configuration Guide

## No API keys. No special Chrome flags. Just your existing Chrome profile.

---

## Setup (one-time)

```bash
cd holding-composition-check
npm install
npx playwright install chromium
```

---

## How it finds your Chrome profile

The script auto-detects your Chrome user data directory:

| OS      | Default path |
|---------|-------------|
| Windows | `%LOCALAPPDATA%\Google\Chrome\User Data` |
| macOS   | `~/Library/Application Support/Google/Chrome` |
| Linux   | `~/.config/google-chrome` |

If it doesn't find it, set the env var manually:
```bash
export CHROME_USER_DATA_DIR="/path/to/your/chrome/profile"
```

---

## Test

```bash
node scripts/fetch_holding.js BBCA
node scripts/fetch_holding.js "analisis holding BCA"
```

Chrome will open, navigate to Stockbit, then close automatically.
Make sure you're already logged in to Stockbit in that Chrome profile.

---

## Optional

```bash
# Increase timeout for slow connections (default: 20000ms)
export TIMEOUT_MS=30000
```
# Setup Instructions (Standard Message to User)

When delivering a generated script, always include this setup block if the user hasn't confirmed they have Node.js + Playwright already:

---

## ▶️ How to Run This Script

**One-time setup** (only needed once on your machine):
```bash
npm init -y
npm install playwright
npx playwright install chromium
```

**Then run:**
```bash
node youtube_search.js
```

A browser window will open, search YouTube, and print results in your terminal.

---

## Tips

- The browser opens in **headed mode** (visible) so you can watch it work.
- For **play** mode, the first video opens automatically and the browser stays open.
- For **search** mode, the browser stays open after printing results so you can keep browsing.
- The script keeps running until you close the browser window — that's expected.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `node` not found | Install Node.js from https://nodejs.org |
| `Cannot find module 'playwright'` | Run `npm install playwright` in the same folder |
| Chromium not installed | Run `npx playwright install chromium` |
| No results found | YouTube may have updated its layout; try running again |

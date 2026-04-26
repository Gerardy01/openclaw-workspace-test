---
name: youtube-search
description: >
  Search YouTube for videos using Playwright browser automation on the user's LOCAL machine, ideally
  reusing the user's existing logged-in Chrome profile when available. Use this skill whenever the
  user wants to find, search, or look up YouTube videos — especially commands like "find latest X
  video", "find most viewed X video", "search YouTube for X", "search and play X", "play X on
  YouTube", "look up X on YouTube", or casual variations like "find me a mrbeast video" or
  "what's a good ghibli song on YouTube". Always trigger this skill for any YouTube search or video
  lookup request. This skill generates a ready-to-run JavaScript (Node.js) script using Playwright
  that opens a real visible browser on the user's machine.
---

# YouTube Search Skill

Generates a **Node.js + Playwright script** the user runs locally. The script opens a real, visible
(headed) Chromium browser, searches YouTube, and either shows results or plays the first video.

## Environment

- Runs on the **user's local machine** (not in Claude's cloud)
- Language: **JavaScript (Node.js)** with `playwright` npm package
- Browser is always **headed (visible)** — the user sees the browser open and work
- Prefer the user's existing signed-in Chrome profile over a fresh incognito-style context
- Browser stays open after completing so the user can keep browsing

## When to Trigger

Trigger on any of:
- "find latest [topic] video"
- "find most viewed [topic] video"
- "search YouTube for [query]"
- "search and play [topic]" / "find and play [topic]"
- "play [topic] on YouTube"
- "look up [topic] on YouTube"
- Casual: "find me a video about X", "what's a good X on YouTube"

---

## Workflow

### Step 1: Parse the request

| Field | How to detect | Values |
|---|---|---|
| `SEARCH_QUERY` | The topic/channel/keyword | e.g. `mrbeast`, `ghibli music` |
| `FILTER` | "latest"/"newest"/"recent" → `latest`; "most viewed"/"popular"/"top" → `most_viewed`; else → `relevant` | `relevant` \| `latest` \| `most_viewed` |
| `ACTION` | "play"/"open"/"watch" → `play`; otherwise → `search` | `search` \| `play` |

### Step 2: Fill in the script template

Read `scripts/youtube_search.js`. Replace the three placeholders at the top:

```js
const SEARCH_QUERY = '{{SEARCH_QUERY}}';  →  const SEARCH_QUERY = 'mrbeast';
const FILTER       = '{{FILTER}}';         →  const FILTER       = 'latest';
const ACTION       = '{{ACTION}}';         →  const ACTION       = 'search';
```

If the user asks for it, keep the browser signed in by using the local Chrome profile
(`CHROME_USER_DATA_DIR` / `YOUTUBE_SEARCH_CHROME_USER_DATA_DIR`). Do not silently fall back to a
fresh browser when the signed-in profile is unavailable; fail loudly and ask for the correct profile
path.

Output the **complete filled-in script** as a JavaScript code block in chat.

> ⚠️ **NEVER write any `.js`, `.mjs`, or temporary files to the filesystem or workspace.**
> Do NOT use bash, create_file, or any file tools. The entire output is a code block in the chat
> response only. The user copies it and runs it themselves on their local machine.

### Step 3: Give run instructions

Always include the setup + run block below (skip setup if user confirms Node/Playwright already installed):

```bash
# One-time setup
npm init -y
npm install playwright
npx playwright install chromium

# Run
node youtube_search.js
```

Then briefly explain what will happen:
- A Chromium window opens and navigates to YouTube
- For **search**: prints up to 8 results (title, channel, views, date, link) then stays open
- For **play**: prints results, navigates to first video, clicks play; browser stays open

---

## Filter → YouTube URL Mapping

| FILTER value | `sp` param | Effect |
|---|---|---|
| `relevant` | *(none)* | Default YouTube ranking |
| `latest` | `CAI%3D` | Sort by upload date (newest first) |
| `most_viewed` | `CAASAhAB` | Sort by view count (most viewed first) |

---

## Examples

**"find latest mrbeast video"**
```js
const SEARCH_QUERY = 'mrbeast';
const FILTER       = 'latest';
const ACTION       = 'search';
```

**"search and play ghibli music"**
```js
const SEARCH_QUERY = 'ghibli music';
const FILTER       = 'relevant';
const ACTION       = 'play';
```

**"find most viewed lofi hip hop"**
```js
const SEARCH_QUERY = 'lofi hip hop';
const FILTER       = 'most_viewed';
const ACTION       = 'search';
```

---

## Terminal Output Format

```
🔍  Searching YouTube for: "mrbeast"
    Filter : 🕐 Latest uploads
    Action : 📋  List results

🎬  YouTube Search: "mrbeast"  —  🕐 Latest uploads
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1. I Spent 50 Hours In Solitary Confinement
     📺  MrBeast
     👁  48M views   ·   📅  3 days ago
     🔗  https://www.youtube.com/watch?v=XXXXX

✅  Results listed above. Browser stays open for browsing.
```

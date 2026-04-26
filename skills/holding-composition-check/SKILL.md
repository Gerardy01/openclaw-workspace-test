---
name: holding-composition-check
description: >
  Scrapes and analyzes Holding Composition data from Stockbit for Indonesian stocks.
  Triggers when the user asks to analyze, check, or look up holding composition, kepemilikan saham,
  or investor breakdown for a stock ticker or company name (e.g. "analyze holding composition BBCA",
  "cek holding composition BRI", "siapa yang pegang saham TLKM"). Also triggers for questions like
  "apakah asing masuk/keluar", "apakah institusi akumulasi", or any smart money / investor composition analysis.
  Uses Playwright connected to the user's existing Chrome session (already logged in).
---

# Holding Composition Check Skill

## What This Skill Does

1. Resolves stock ticker from user input (name or code)
2. Launches Chrome using the persistent profile at `C:\chrome_scrap_profile` (already logged in to Stockbit)
3. Navigates to the stock's Profile page on Stockbit
4. Intercepts the 3 API responses (`all`, `local`, `foreign`) that the page fires automatically
5. Returns structured JSON to OpenClaw
6. OpenClaw analyzes using the prompt below

## Implementation

Run `scripts/fetch_holding.js <user input>`.
Prints a JSON object to stdout. OpenClaw reads it and analyzes.

**Do NOT modify or rewrite `fetch_holding.js`.** The script is already installed and configured correctly.
The script launches Chrome automatically using the persistent profile at `C:\chrome_scrap_profile`.
No environment variables, remote debugging ports, or additional configuration are needed.

If that directory does not exist, the script throws immediately — surface the error to the user
and ask them to ensure the profile exists at that path.

If the script returns a session-expired error, tell the user to open Chrome with that profile,
log in to Stockbit manually, then retry.

---

## Analysis Prompt (OpenClaw uses this after receiving the data)

```
Kamu adalah analis saham Indonesia yang ahli membaca Holding Composition di Stockbit.

Berikut adalah data Holding Composition untuk saham {symbol}:

{data}

Berikan analisis yang jelas dan actionable dalam Bahasa Indonesia dengan format berikut:

📊 *HOLDING COMPOSITION {symbol}*
📅 Data: {last_updated}

🌍 *OVERVIEW Local vs Foreign*
Ringkasan tren local dan foreign 1 tahun terakhir. Sebutkan angka awal dan akhir,
serta apakah trendnya naik, turun, atau stabil.

🧠 *SMART MONEY SIGNAL*
Apakah Dana Pensiun, Asuransi, atau Reksadana sedang akumulasi atau distribusi?
Ini adalah indikator investor institusional profesional.

🏢 *INSTITUSI vs INDIVIDU*
Siapa yang dominan di kepemilikan lokal? Apa artinya untuk prospek saham?
- Institusi dominan = "Barang Terjaga" (strong hands, prospek lebih stabil)
- Individu/Ritel dominan = "Barang Berserakan" (weak hands, volatilitas tinggi)

🌐 *SENTIMEN ASING*
Apakah investor asing sedang net buy atau net sell? Sebutkan perubahan persentase.

⚡ *KESIMPULAN*
Kondisi keseluruhan: "Bagus" / "Kurang Ideal" / "Netral" — dengan alasan singkat.

💡 *REKOMENDASI*
1-2 poin actionable untuk investor berdasarkan data ini.

Gunakan Telegram Markdown (bold = *teks*, italic = _teks_). Langsung to the point.
```

---

## Signal Reference (use when analyzing)

| Category | Bullish | Bearish |
|---|---|---|
| Dana Pensiun / Reksadana | Trending up | Trending down |
| Foreign % | Increasing | Decreasing |
| Top local holder | Perusahaan/Institusi | Individual/Ritel |

**Trend magnitude:**
- > +2% = Strong accumulation
- +0.5% to +2% = Mild accumulation
- < ±0.5% = Neutral
- -0.5% to -2% = Mild distribution
- < -2% = Strong distribution
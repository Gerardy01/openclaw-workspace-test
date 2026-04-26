#!/usr/bin/env node
/**
 * Stockbit Holding Composition Fetcher
 *
 * Opens Chrome using your existing profile,
 * navigates to the stock profile page, clicks each tab (All, Local, Foreign)
 * to trigger their API calls, and intercepts the responses.
 *
 * Usage:
 *   node fetch_holding.js "analisis holding composition BBCA"
 *   node fetch_holding.js BBCA
 *
 * Prints JSON to stdout for OpenClaw to analyze.
 */

const fs = require('fs');
const { chromium } = require('playwright');

const TIMEOUT_MS = parseInt(process.env.TIMEOUT_MS || '30000');
const TAB_WAIT_MS = 5000;

const NAME_MAP = {
  'bca': 'BBCA', 'bank central asia': 'BBCA',
  'bri': 'BBRI', 'bank rakyat': 'BBRI',
  'bni': 'BBNI', 'bank negara': 'BBNI',
  'mandiri': 'BMRI', 'bank mandiri': 'BMRI',
  'telkom': 'TLKM', 'telekomunikasi': 'TLKM',
  'goto': 'GOTO', 'gojek': 'GOTO',
  'astra': 'ASII', 'indofood': 'INDF',
  'unilever': 'UNVR', 'antam': 'ANTM',
  'bukit asam': 'PTBA', 'adaro': 'ADRO',
  'vale': 'INCO', 'wijaya': 'WIKA',
};

const SKIP_WORDS = new Set([
  'CARI', 'CEK', 'HOLDING', 'SAHAM', 'BELI', 'JUAL',
  'ANALISA', 'ANALYZE', 'ANALISIS', 'COMPOSITION', 'KOMPOSISI',
  'KEPEMILIKAN', 'ASING', 'LOKAL', 'LOCAL', 'FOREIGN', 'DATA', 'INFO', 'UNTUK',
]);

function resolveTicker(userInput) {
  const lower = userInput.toLowerCase();
  for (const [key, ticker] of Object.entries(NAME_MAP)) {
    if (lower.includes(key)) return ticker;
  }
  for (const word of userInput.split(/\s+/)) {
    const clean = word.replace(/[^a-zA-Z]/g, '').toUpperCase();
    if (clean.length >= 2 && clean.length <= 5 && /^[A-Z]+$/.test(clean)) {
      if (!SKIP_WORDS.has(clean)) return clean;
    }
  }
  return null;
}

function detectChromeUserDataDir() {
  const useDataDir = 'C:\\chrome_scrap_profile';
  if (fs.existsSync(useDataDir)) return useDataDir;
  return '';
}

async function launchBrowser() {
  const userDataDir = detectChromeUserDataDir();
  if (!userDataDir) {
    throw new Error('Chrome profile not found at C:\\chrome_scrap_profile. Pastikan folder profile ada dan sudah login Stockbit.');
  }
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    channel: 'chrome',
    args: ['--start-maximized'],
    noViewport: true,
  });
  return context;
}

const API_BASE = 'exodus.stockbit.com/emitten-metadata/shareholders';

function waitForShareholderResponse(page, type, timeoutMs = TAB_WAIT_MS) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      page.off('response', handler);
      console.error(`[WARN] Timeout waiting for shareholder_type=${type}`);
      resolve(null);
    }, timeoutMs);

    async function handler(response) {
      const url = response.url();
      if (!url.includes(API_BASE)) return;
      if (!url.includes(`shareholder_type=${type}`)) return;
      console.error(`[DEBUG] Intercepted: ${url}`);
      try {
        const json = await response.json();
        console.error(`[DEBUG] Message for ${type}: ${json?.message}`);
        if (json?.message === 'Successfully retrieved chart data') {
          clearTimeout(timer);
          page.off('response', handler);
          resolve(json.data);
        }
      } catch (e) {
        console.error(`[DEBUG] JSON parse error for ${type}: ${e.message}`);
      }
    }

    page.on('response', handler);
  });
}

async function clickHoldingTab(page, tabText) {
  console.error(`[DEBUG] Attempting to click tab: "${tabText}"`);

  const strategies = [
    `button:has-text("${tabText}")`,
    `[role="tab"]:has-text("${tabText}")`,
    `text="${tabText}"`,
  ];

  for (const selector of strategies) {
    try {
      const els = await page.locator(selector).all();
      console.error(`[DEBUG] Selector "${selector}" found ${els.length} element(s)`);
      for (const el of els) {
        const visible = await el.isVisible().catch(() => false);
        const text = await el.innerText().catch(() => '');
        console.error(`[DEBUG]   -> visible=${visible}, text="${text.trim()}"`);
        if (visible && text.trim().toLowerCase() === tabText.toLowerCase()) {
          await el.scrollIntoViewIfNeeded();
          await el.click();
          console.error(`[DEBUG] Clicked "${tabText}" using selector "${selector}"`);
          return true;
        }
      }
    } catch (e) {
      console.error(`[DEBUG] Selector "${selector}" error: ${e.message}`);
    }
  }

  console.error(`[WARN] Could not find clickable tab for "${tabText}"`);
  return false;
}

async function fetchHoldingData(ticker) {
  const context = await launchBrowser();
  const page = await context.newPage();

  try {
    // Attach ALL listener before navigation so we don't miss the auto-fired request
    const allPromise = waitForShareholderResponse(page, 'all', TIMEOUT_MS);

    await page.goto(`https://stockbit.com/symbol/${ticker}/profile`, {
      waitUntil: 'networkidle',
      timeout: TIMEOUT_MS,
    });

    const currentUrl = page.url();
    if (currentUrl.includes('/login') || currentUrl.includes('/register')) {
      return { error: 'Sesi Stockbit expired. Silakan login ulang di Chrome.' };
    }

    const allData = await allPromise;
    if (!allData) {
      return { error: `Tidak ada data holding composition untuk ${ticker}. Pastikan kode saham benar.` };
    }

    await page.waitForTimeout(1000);

    // Click LOCAL tab
    const localPromise = waitForShareholderResponse(page, 'local', TAB_WAIT_MS);
    await clickHoldingTab(page, 'Local');
    const localData = await localPromise;

    await page.waitForTimeout(500);

    // Click FOREIGN tab
    const foreignPromise = waitForShareholderResponse(page, 'foreign', TAB_WAIT_MS);
    await clickHoldingTab(page, 'Foreign');
    const foreignData = await foreignPromise;

    return {
      symbol: ticker,
      last_updated: allData?.last_update ?? 'N/A',
      all: allData ?? null,
      local: localData ?? null,
      foreign: foreignData ?? null,
    };

  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
  }
}

async function main() {
  const userInput = process.argv.slice(2).join(' ').trim();

  if (!userInput) {
    console.log(JSON.stringify({ error: 'No input. Usage: node fetch_holding.js <ticker or query>' }));
    process.exit(1);
  }

  const ticker = resolveTicker(userInput);
  if (!ticker) {
    console.log(JSON.stringify({
      error: `Tidak dapat menemukan kode saham dari: "${userInput}". Contoh: "analisis BBCA" atau "holding TLKM"`,
    }));
    process.exit(0);
  }

  try {
    const data = await fetchHoldingData(ticker);
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.log(JSON.stringify({ error: `Error: ${err.message}` }));
    process.exit(0);
  }
}

main();
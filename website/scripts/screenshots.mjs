// Regenerates website/public/screenshots/*.webp from the real app.
// Usage (from website/): npm run screenshots
// Requires root dependencies (`npm ci` in the repo root) and a Playwright Chromium
// (`npx playwright install chromium`), or set PW_CHANNEL=chrome to use an installed Chrome.
import { spawn } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const outDir = path.resolve(here, '../public/screenshots');
const PORT = 4317;
const APP_URL = `http://localhost:${PORT}/TimeLineDraw/`;
const only = process.argv.slice(2);

// Placeholder data only: generic names, no real hosts, packages, people or tokens.
const flows = [
  { id: 'f-launch', title: 'App launch' },
  { id: 'f-net', title: 'Network' },
  { id: 'f-db', title: 'Database' },
  { id: 'f-ui', title: 'UI thread' },
  { id: 'f-bg', title: 'Background sync' },
];
const ev = (id, flowId, title, startMs, endMs, color, notes) => ({
  id, flowId, title, startMs, endMs, color, ...(notes ? { notes } : {}),
});
const events = [
  ev('e1', 'f-launch', 'Cold start', 0, 600, '#c7d2fe', 'Process start for com.example.app'),
  ev('e2', 'f-launch', 'Splash', 600, 1400, '#ddd6fe'),
  ev('e3', 'f-launch', 'Ready', 4200, 4900, '#bbf7d0', 'First frame with content'),
  ev('e4', 'f-net', 'Auth token', 500, 1300, '#bae6fd', 'POST api.example.com/token'),
  ev('e5', 'f-net', 'Fetch profile', 1400, 2600, '#a5f3fc'),
  ev('e6', 'f-net', 'Fetch feed', 2600, 4000, '#99f6e4', 'Paginated, first 20 items'),
  ev('e7', 'f-db', 'Migrate', 200, 900, '#fde68a'),
  ev('e8', 'f-db', 'Load cache', 900, 1800, '#fed7aa', 'Warm read of 1,200 rows'),
  ev('e9', 'f-db', 'Write feed', 4000, 4600, '#fecaca'),
  ev('e10', 'f-ui', 'Layout', 1400, 2000, '#fbcfe8'),
  ev('e11', 'f-ui', 'Render feed', 4000, 4600, '#f5d0fe'),
  ev('e12', 'f-bg', 'Prefetch images', 2800, 5200, '#d9f99d', 'Low priority queue'),
];

const seed = (theme, extra = {}) => ({
  state: { flows, events, maxDuration: 6000, theme, ...extra },
  version: 0,
});

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

/** Each scene: prepare the page; optional clip/viewport. */
const scenes = [
  { name: 'timeline', alt: 'Main timeline' },
  { name: 'empty', state: { flows: [], events: [] }, expect: (p) => p.getByText('No flows yet') },
  {
    name: 'add-flow',
    expect: (p) => p.getByPlaceholder('Flow name…'),
    run: async (p) => {
      await p.getByRole('button', { name: 'New flow' }).first().click();
      await p.getByPlaceholder('Flow name…').fill('Payments');
    },
  },
  {
    name: 'add-event',
    expect: (p) => p.getByPlaceholder('Event name…'),
    run: async (p) => {
      await p.getByRole('button', { name: 'New event' }).click();
      await p.getByPlaceholder('Event name…').fill('Checkout');
    },
  },
  {
    name: 'edit-event',
    expect: (p) => p.getByPlaceholder('Optional details, shown in the tooltip'),
    run: async (p) => {
      await eventEl(p, 'e6').dblclick();
      await p.getByRole('dialog').waitFor();
    },
  },
  {
    name: 'select-event',
    expect: (p) => p.getByTitle('Edit (Enter)').first(),
    run: async (p) => {
      const e = eventEl(p, 'e8');
      await e.click();
      await e.hover();
      await p.waitForTimeout(900);
    },
  },
  {
    name: 'settings',
    expect: (p) => p.locator('#visual-settings'),
    run: async (p) => {
      await p.getByRole('button', { name: 'Visual settings' }).click();
    },
  },
  {
    name: 'search',
    expect: (p) => p.getByLabel('Clear search'),
    run: async (p) => {
      await p.getByLabel('Search events').fill('fetch');
    },
  },
  {
    name: 'file-menu',
    expect: (p) => p.getByText('Import JSON…'),
    run: async (p) => {
      await p.getByRole('button', { name: 'File' }).click();
    },
  },
  {
    name: 'shortcuts',
    expect: (p) => p.getByText('Focus search'),
    run: async (p) => {
      await p.getByTitle('Keyboard shortcuts').click();
    },
  },
  {
    name: 'clear-all',
    expect: (p) => p.getByRole('alertdialog').or(p.getByRole('dialog')).first(),
    run: async (p) => {
      await p.getByTitle('Clear all data').click();
      await p.getByRole('alertdialog').or(p.getByRole('dialog')).first().waitFor();
    },
  },
  { name: 'styled', state: { rowHeight: 56, textScale: 120, flowColumnWidth: 180, zoom: 1.4 } },
  { name: 'mobile', viewport: MOBILE },
];

function eventEl(p, id) {
  return p.locator(`[data-event-id="${id}"]`);
}

async function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`App did not start at ${url}`);
}

async function main() {
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const stop = () => server.kill();
  process.on('exit', stop);

  try {
    await waitForServer(APP_URL);
    await mkdir(outDir, { recursive: true });
    const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
    const errors = [];

    for (const scene of scenes) {
      if (only.length && !only.includes(scene.name)) continue;
      for (const theme of ['light', 'dark']) {
        const viewport = scene.viewport ?? DESKTOP;
        const context = await browser.newContext({
          viewport,
          deviceScaleFactor: 2,
          colorScheme: theme,
          reducedMotion: 'reduce',
          locale: 'en-US',
        });
        const page = await context.newPage();
        page.on('pageerror', (e) => errors.push(`${scene.name}/${theme}: ${e.message}`));
        await context.addInitScript((value) => {
          if (!sessionStorage.getItem('seeded')) {
            localStorage.setItem('timeline-storage', value);
            sessionStorage.setItem('seeded', '1');
          }
        }, JSON.stringify(seed(theme, scene.state)));
        await page.goto(APP_URL, { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
        if (scene.run) await scene.run(page);
        await page.mouse.move(0, viewport.height - 1).catch(() => {});
        if (scene.name === 'select-event') await eventEl(page, 'e8').hover();
        await page.waitForTimeout(600);

        // Sanity checks: expected UI is visible, theme applied, only placeholder text on screen.
        const visible = scene.expect ? await scene.expect(page).isVisible() : true;
        const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
        const text = await page.evaluate(() => document.body.innerText);
        const leaks = text.match(/[\w.+-]+@[\w-]+\.[\w.]+|https?:\/\/(?!localhost)\S+|\b(?:att|token=|ghp_)\w*/gi);
        if (!visible) errors.push(`${scene.name}/${theme}: expected element not visible`);
        if (isDark !== (theme === 'dark')) errors.push(`${scene.name}/${theme}: wrong theme`);
        if (leaks) errors.push(`${scene.name}/${theme}: non-placeholder text ${leaks.join(', ')}`);

        const png = await page.screenshot({ fullPage: false });
        const base = path.join(outDir, `${scene.name}-${theme}`);
        await rm(`${base}.webp`, { force: true });
        await sharp(png).webp({ quality: 82 }).toFile(`${base}@2x.webp`);
        await sharp(png).resize({ width: viewport.width }).webp({ quality: 82 }).toFile(`${base}.webp`);
        console.log(`✓ ${scene.name}-${theme}`);
        await context.close();
      }
    }

    await browser.close();
    if (errors.length) {
      console.error('Page errors:\n' + errors.join('\n'));
      process.exitCode = 1;
    }
  } finally {
    stop();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

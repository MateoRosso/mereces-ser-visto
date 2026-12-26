import { chromium } from 'playwright';

const browser = await chromium.launch();
const base = '/private/tmp/claude-501/-Users-mateorosso-Desktop-mateo-portfolio/e2e3c261-9910-46f2-857d-7deaa24c54f7/scratchpad';

for (const [w, h] of [[1280, 800], [1366, 768], [1097, 578]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });

  const procTop = await p.evaluate(() => document.querySelector('#proceso').getBoundingClientRect().top + window.scrollY);
  // scroll to where card 4 should be dwelling
  await p.evaluate((y) => window.scrollTo(0, y + 4100), procTop);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${base}/repro-${w}x${h}-a.png` });

  // scroll a bit further to see if it's "sliding down" unexpectedly
  await p.evaluate((y) => window.scrollTo(0, y + 4300), procTop);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${base}/repro-${w}x${h}-b.png` });

  const scrollWidth = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(w, h, 'scrollWidth', scrollWidth, 'errors', errors);
  await ctx.close();
}

await browser.close();

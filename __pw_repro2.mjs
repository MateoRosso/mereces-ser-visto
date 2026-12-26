import { chromium } from 'playwright';

const browser = await chromium.launch();
const base = '/private/tmp/claude-501/-Users-mateorosso-Desktop-mateo-portfolio/e2e3c261-9910-46f2-857d-7deaa24c54f7/scratchpad';

for (const [w, h] of [[1280, 800], [1097, 578]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });

  const procTop = await p.evaluate(() => document.querySelector('#proceso').getBoundingClientRect().top + window.scrollY);
  const trackHeight = await p.evaluate(() => document.querySelector('#proceso').scrollHeight);
  console.log(w, h, 'trackHeight', trackHeight);

  // check heading text doesn't overflow at the very start (no scroll needed)
  await p.evaluate((y) => window.scrollTo(0, y + 10), procTop);
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${base}/repro2-${w}x${h}-heading.png` });

  // live scroll through the "should be dwelling" window using mouse wheel,
  // logging card/heading top every step to check for drift
  const startFrac = 0.70; // roughly where card 4 should be dwelling, proportional
  await p.evaluate((y) => window.scrollTo(0, y), procTop + trackHeight * startFrac);
  await p.waitForTimeout(300);

  const log = [];
  for (let i = 0; i < 20; i++) {
    await p.mouse.wheel(0, 15);
    await p.waitForTimeout(50);
    const info = await p.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('#proceso [style*="background-color"]'));
      const big = cards.filter(c => c.getBoundingClientRect().width > 300);
      const last = big[big.length - 1];
      const h2 = document.querySelector('#proceso h2');
      return {
        scrollY: window.scrollY,
        cardTop: last ? Math.round(last.getBoundingClientRect().top) : null,
        headingTop: h2 ? Math.round(h2.getBoundingClientRect().top) : null,
      };
    });
    log.push(info);
  }
  console.log(w, 'x', h, JSON.stringify(log));

  const scrollWidth = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(w, h, 'scrollWidth', scrollWidth, 'errors', errors);
  await ctx.close();
}

await browser.close();

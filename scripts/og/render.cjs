// Renders og.html to public/og-image.png (1200×630), the link-preview image.
// Run: node scripts/og/render.cjs
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(__dirname, 'og.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, '../../public/og-image.png') });
  await b.close();
})();

/* Automatic test of the short TV address tv/teste/ (02/Jan/2027).
   solverone.com.br/tv/teste is typed with the remote on the TV browser and must land on the CamTV TV test pages
   in FeatureTesting, keeping ?query and #hash. Nothing here talks to the network: the target is simulated.
   Use: node teste/tv-teste.js   (starts its own local server; needs Playwright installed) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), TARGET = 'https://solverone.com.br/FeatureTesting/camtv-tv/';
const server = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (req.url.split('?')[0].endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => { res.writeHead(e ? 404 : 200, { 'Content-Type': 'text/html' }); res.end(e ? 'not found' : b); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const BASE = 'http://localhost:' + server.address().port, browser = await chromium.launch(), failures = [];
  const check = (c, m) => { if (c) process.stdout.write('  ✓ ' + m + '\n'); else failures.push(m); };
  try {
    const ctx = await browser.newContext(); await ctx.route('https://solverone.com.br/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>target</title>' }));
    let p = await ctx.newPage(); await p.goto(BASE + '/tv/teste/'); await p.waitForURL(u => String(u).startsWith('https://'), { timeout: 5000 }).catch(() => {});
    check(p.url() === TARGET, 'tv/teste/ lands on ' + TARGET + ' (got ' + p.url() + ')');
    p = await ctx.newPage(); await p.goto(BASE + '/tv/teste/?a=1#B'); await p.waitForURL(u => String(u).startsWith('https://'), { timeout: 5000 }).catch(() => {});
    check(p.url() === TARGET + '?a=1#B', 'query and hash are kept');
    p = await ctx.newPage(); await p.goto(BASE + '/t/'); await p.waitForURL(u => String(u).startsWith('https://'), { timeout: 5000 }).catch(() => {});
    check(p.url() === TARGET, 'the shortest address, t/, lands on the same place (got ' + p.url() + ')');
    const nojs = await browser.newContext({ javaScriptEnabled: false }); p = await nojs.newPage(); await p.goto(BASE + '/tv/teste/');
    check(await p.locator('a[href="' + TARGET + '"]').count() === 1, 'without JavaScript there is a link to the target');
  } finally { await browser.close(); server.close(); }
  if (failures.length) { failures.forEach(f => console.error('  ✗ ' + f)); process.exit(1); }
  console.log('tv/teste: all checks passed');
})();

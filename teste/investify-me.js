/* Automatic test of the forward page investify-me/ (11/Dez/2026).
   The MoneyTRIO repository is being renamed (investify-me -> moneytrio). GitHub Pages does not forward the old
   project address, so solverone.com.br/investify-me/ would answer "not found". This folder keeps the old address
   alive: it sends the person to the official address, https://moneytrio.solverone.com.br/, keeping ?query and #hash.
   Nothing here talks to the network: the official address is simulated.
   Use: node teste/investify-me.js   (starts its own local server; needs Playwright installed) */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const OFFICIAL = 'https://moneytrio.solverone.com.br/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const asked = [];   /* every request the local server got: { url, status } */
const server = http.createServer((req, res) => {
  const answer = (status, type, body) => { asked.push({ url: req.url, status: status }); res.writeHead(status, { 'Content-Type': type }); res.end(body); };
  let rel; try { rel = decodeURIComponent(req.url.split('?')[0]); } catch (e) { return answer(400, 'text/plain', 'bad address'); }
  let f = path.join(ROOT, rel);
  if (f !== ROOT && f.indexOf(ROOT + path.sep) !== 0) return answer(403, 'text/plain', 'outside the site');
  if (rel.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => { if (e) return answer(404, 'text/plain', 'not found'); answer(200, TYPES[path.extname(f)] || 'application/octet-stream', b); });
});
let browser = null;
(async () => {
  await new Promise(r => server.listen(0, r));
  const BASE = 'http://localhost:' + server.address().port;
  browser = await chromium.launch();
  const failures = []; let n = 0;
  const check = (c, m) => { n++; if (c) process.stdout.write('  ✓ ' + m + '\n'); else failures.push(m); };
  async function open(address, options) {
    const ctx = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, options || {}));
    const outside = [];
    await ctx.route(u => !String(u).startsWith(BASE), (route) => {
      const u = route.request().url(); outside.push(u);
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>MoneyTRIO (simulated)</title>' });
    });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('about:blank');
    await page.goto(BASE + address).catch(() => {});   /* the page leaves at once: the navigation may be interrupted */
    return { ctx, page, errors, outside };
  }
  const arrived = async (page, where) => { try { await page.waitForURL(where, { timeout: 5000 }); return true; } catch (e) { return false; } };

  /* 1. the old address forwards to the official one */
  let t = await open('/investify-me/');
  const went = await arrived(t.page, OFFICIAL);
  const served = asked.some(a => a.url === '/investify-me/' && a.status === 200);
  check(served && went, '1. /investify-me/ is served and goes to ' + OFFICIAL + ' (served: ' + served + '; ended at ' + t.page.url() + ')');
  check(served && t.errors.length === 0, '1. no page error (' + (t.errors.join(' | ') || 'none') + ')');
  await t.page.goBack().catch(() => {});
  check(went && t.page.url().indexOf('/investify-me') === -1, '1. Back does not land on the forward page again (' + t.page.url() + ')');
  await t.ctx.close();

  /* 2. ?query and #hash survive the trip */
  t = await open('/investify-me/?a=1&b=dois#/budget/2026');
  check(await arrived(t.page, OFFICIAL + '?a=1&b=dois#/budget/2026'), '2. ?query and #hash are kept (' + t.page.url() + ')');
  await t.ctx.close();

  /* 3. opening index.html by name forwards too */
  t = await open('/investify-me/index.html');
  check(await arrived(t.page, OFFICIAL), '3. /investify-me/index.html goes to the official address (' + t.page.url() + ')');
  await t.ctx.close();

  /* 4. without JavaScript the person is still forwarded, to the front page: a page without a program cannot carry
        ?query and #hash along, and that limit is accepted */
  t = await open('/investify-me/?a=1#/budget/2026', { javaScriptEnabled: false });
  check(await arrived(t.page, u => String(u).indexOf(OFFICIAL) === 0), '4. without JavaScript the page still forwards to the official address (' + t.page.url() + ')');
  await t.ctx.close();

  /* 5. the page itself: one request, nothing from outside, link in Portuguese and English, kept out of search engines */
  asked.length = 0;
  t = await open('/investify-me/');
  await arrived(t.page, OFFICIAL);
  const others = t.outside.filter(u => u.indexOf(OFFICIAL) !== 0);
  check(asked.length === 1 && asked[0].url === '/investify-me/' && asked[0].status === 200 && others.length === 0, '5. the forward page asks for nothing but itself (local: ' + asked.map(a => a.url + ' ' + a.status).join(', ') + '; outside: ' + (others.join(', ') || 'none') + ')');
  await t.ctx.close();
  let html = ''; try { html = fs.readFileSync(path.join(ROOT, 'investify-me', 'index.html'), 'utf8'); } catch (e) {}
  check(/<a [^>]*href="https:\/\/moneytrio\.solverone\.com\.br\/"/.test(html), '5. the page has a plain link to the official address');
  check(/mudou de endereço/.test(html) && /has moved/.test(html), '5. the text is in Portuguese and in English');
  check(/<meta name="robots" content="noindex">/.test(html), '5. the page is kept out of search engines (noindex)');
  check(html.length > 0 && !/(src|href)="(https?:)?\/\/(?!moneytrio\.solverone\.com\.br\/")/.test(html), '5. the page loads nothing from another site');
  check(html.length > 0 && !fs.existsSync(path.join(ROOT, 'investify-me', 'sw.js')), '5. no service worker in the folder (switching the old one off is the MoneyTRIO conversation\'s call)');

  if (failures.length) { console.log('\nFAILED:\n - ' + failures.join('\n - ')); process.exitCode = 1; return; }
  console.log('OK: investify-me.js (' + n + ' checks)');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(async () => { try { if (browser) await browser.close(); } catch (e) {} server.close(); });

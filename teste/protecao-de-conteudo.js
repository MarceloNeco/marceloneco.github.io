/* Teste da regra de proteção de conteúdo do Portal (docs/specs/protecao-de-conteudo.md, CA-1 a CA-4).
   Uso: node teste/protecao-de-conteudo.js   (sobe um servidor local sozinho; precisa do Playwright instalado)
   PASTA=<pasta> testa outra cópia do site. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.PASTA || path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const servidor = http.createServer((req, res) => {
  let f = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end('nao'); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); });
});
const APPS = [
  ['MoneyTRIO', 'https://moneytrio.solverone.com.br/'], ['RiseONE', 'https://marceloneco.github.io/rise-one/'],
  ['OmniLifeONE', 'https://marceloneco.github.io/omnilife-one/'], ['RadarONE', 'https://solverone.com.br/radar-one/'],
  ['Bolinho de Chuva', 'https://solverone.com.br/kids/'], ['Cifras e Acordes', 'https://marceloneco.github.io/cifras-violao/']
];
(async () => {
  await new Promise(r => servidor.listen(0, r));
  const BASE = 'http://localhost:' + servidor.address().port;
  const browser = await chromium.launch();
  const falhas = []; let n = 0;
  const ok = (c, m) => { n++; if (c) console.log('  ✓ ' + m); else { falhas.push(m); console.log('  ✗ ' + m); } };
  async function abrir(vp, movel, regra) {
    const ctx = await browser.newContext({ viewport: vp, isMobile: movel, hasTouch: movel, locale: 'pt-BR' });
    await ctx.route(u => u.hostname !== 'localhost' || u.pathname.startsWith('/solverone-dados/'), (route) => {
      const u = route.request().url();
      if (u.endsWith('/solverone-dados/recursos/portal.json') && regra) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(regra) });
      if (u.startsWith('https://fonts.googleapis.com/')) return route.fulfill({ status: 200, contentType: 'text/css', body: "@font-face{font-family:Manrope;src:url(https://fonts.gstatic.com/x.woff2)}" });
      if (u.startsWith('https://fora.example/')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.__estranho = "fora"' });
      return route.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'nao' });
    });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(e.message));
    await page.addInitScript(() => { window.__bloqueios = []; document.addEventListener('securitypolicyviolation', e => window.__bloqueios.push(e.violatedDirective + ' ' + e.blockedURI)); });
    await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
    return { ctx, page, erros };
  }
  const retrato = (page) => page.evaluate(() => [...document.querySelectorAll('#apps a.app')].map(a => [a.querySelector('.nm').textContent, a.href, a.target, a.rel]));

  /* CA-1 */
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  const regra = Object.fromEntries((m ? m[1] : '').split(';').map(s => s.trim().split(/\s+/)).filter(a => a[0]).map(a => [a[0], a.slice(1).join(' ')]));
  ok(!!m, 'CA-1: a página declara a regra');
  ok(regra['script-src'] === "'self'", 'CA-1: programas só do próprio site (veio: ' + regra['script-src'] + ')');
  ok(regra['default-src'] === "'self'" && regra['object-src'] === "'none'" && regra['base-uri'] === "'none'" && regra['form-action'] === "'none'", 'CA-1: o resto fechado por padrão');
  ok(!!m && html.indexOf(m[0]) < html.search(/<(link|script|style)\b/), 'CA-1: a regra vem antes de qualquer arquivo');

  /* CA-3 no celular e no computador */
  for (const [nome, vp, movel] of [['celular', { width: 390, height: 844 }, true], ['computador', { width: 1440, height: 900 }, false]]) {
    const { ctx, page, erros } = await abrir(vp, movel, { recursos: { 'portal.toptal-badge': { ligado: true } } });
    const r = await retrato(page);
    ok(JSON.stringify(r) === JSON.stringify(APPS.map(a => [a[0], a[1], '_blank', 'noopener'])), 'CA-3: os 6 apps com nome e link certos no ' + nome);
    await page.click('.lang button[data-lang="en"]');
    const en = await page.evaluate(() => [document.documentElement.lang, document.title, document.querySelectorAll('#apps .nm')[4].textContent]);
    ok(en.join('|') === 'en|Marcelo Freitas | Project Portal|Rain Dumpling', 'CA-3: trocar para inglês muda os textos no ' + nome);
    await page.click('.lang button[data-lang="pt"]');
    ok(await page.title() === 'Marcelo Freitas | Portal de Projetos', 'CA-3: voltar para português no ' + nome);
    await page.waitForFunction(() => { const i = document.querySelector('#toptal-badge img.tt-white'); return i && i.offsetWidth > 0; }, null, { timeout: 5000 }).then(() => ok(true, 'CA-3: o selo ligado aparece no ' + nome), () => ok(false, 'CA-3: o selo ligado aparece no ' + nome));
    ok(await page.evaluate(() => { const c = document.querySelector('#apps .chip'); return getComputedStyle(document.body).fontFamily.includes('Manrope') && !!document.querySelector('#apps .spot').style.left && !!c.style.top; }), 'CA-3: estilos e letras no lugar no ' + nome);
    const b = await page.evaluate(() => window.__bloqueios);
    ok(!b.length && !erros.length, 'CA-3: nada bloqueado e nenhum erro no ' + nome + ' ' + JSON.stringify(b.concat(erros)));

    /* CA-2: três jeitos de pôr programa estranho */
    await page.evaluate(() => {
      const s = document.createElement('script'); s.textContent = 'window.__estranho = "dentro"'; document.body.appendChild(s);
      const f = document.createElement('script'); f.src = 'https://fora.example/x.js'; document.body.appendChild(f);
      const d = document.createElement('div'); d.innerHTML = '<img src="nao-existe.png" onerror="window.__estranho = \'atributo\'">'; document.body.appendChild(d);
    });
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => window.__bloqueios.length >= 3 || window.__estranho, null, { timeout: 5000 }).catch(() => {});
    const e = await page.evaluate(() => [window.__estranho || 'nada', window.__bloqueios.length]);
    ok(e[0] === 'nada' && e[1] >= 3, 'CA-2: programa estranho não roda no ' + nome + ' (rodou: ' + e[0] + ', bloqueados: ' + e[1] + ')');
    await ctx.close();
  }
  /* CA-4: manutenção ligada pelo RootifyONE */
  {
    const { ctx, page, erros } = await abrir({ width: 390, height: 844 }, true, { recursos: { app: { ligado: false } } });
    const t = await page.waitForSelector('#dgo-manutencao', { timeout: 5000 }).then(() => page.evaluate(() => [document.querySelector('#dgo-manutencao-tit').textContent, getComputedStyle(document.querySelector('#dgo-manutencao')).position, window.__bloqueios.length]), () => ['sem tela']);
    ok(t.join('|') === 'Em manutenção|fixed|0' && !erros.length, 'CA-4: a tela de manutenção aparece como antes (veio: ' + t.join('|') + ')');
    await ctx.close();
  }
  console.log(falhas.length ? '\nFALHOU: ' + falhas.length + ' de ' + n : '\nTudo certo: ' + n + ' conferências');
  await browser.close(); servidor.close(); process.exit(falhas.length ? 1 : 0);
})();

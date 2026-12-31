/* portal.js — a lista de apps do Portal e o funcionamento da página (v2.8, 31/Dez/2026).
   Saiu de dentro do index.html, sem mudar nada, por causa da regra de proteção de conteúdo (docs/specs/protecao-de-conteudo.md). */
/* =================================================================
   APPS DO PORTAL
   - url:    endereço do app (é aqui que se troca o link)
   - soon:   true mostra o selo "Em breve"; apague a linha quando o app estiver no ar
   - color:  cor da etiqueta (vermelho verde azul, de 0 a 255)
   - spots:  áreas da imagem que ficam clicáveis [x, y, largura, altura],
             em pixels da imagem original (1408 x 768)
   - chip:   onde fica a etiqueta com o nome; align 'left' = o ponto é o
             canto esquerdo da etiqueta, 'right' = o canto direito
   - thumb:  recorte da imagem usado como miniatura no celular
   ================================================================= */
const APPS = [
  {
    id: 'moneytrio',
    url: 'https://moneytrio.solverone.com.br/',
    color: '214 160 118',
    name: { pt: 'MoneyTRIO', en: 'MoneyTRIO' },
    desc: { pt: 'Finanças pessoais: BudgetONE, InvestifyONE e TaxONE',
            en: 'Personal finance: BudgetONE, InvestifyONE and TaxONE' },
    spots: [[40, 15, 445, 235]],
    chip: { x: 62, y: 262, align: 'left' },
    thumb: [40, 15, 445, 235]
  },
  {
    id: 'riseone',
    url: 'https://marceloneco.github.io/rise-one/',
    color: '190 176 236',
    name: { pt: 'RiseONE', en: 'RiseONE' },
    desc: { pt: 'Treino, corrida e dieta, com metas e evolução',
            en: 'Training, running and diet, with goals and progress' },
    spots: [[1035, 5, 365, 348]],
    chip: { x: 1030, y: 92, align: 'right' },
    thumb: [1045, 55, 355, 305]
  },
  {
    id: 'omnilifeone',
    url: 'https://marceloneco.github.io/omnilife-one/',
    color: '228 164 96',
    name: { pt: 'OmniLifeONE', en: 'OmniLifeONE' },
    desc: { pt: 'Casa e família num lugar só: compras, agenda e saúde',
            en: 'Home and family in one place: shopping, calendar and health' },
    spots: [[1236, 352, 156, 160], [1100, 525, 300, 205]],
    chip: { x: 1222, y: 402, align: 'right' },
    thumb: [1105, 525, 295, 200]
  },
  {
    id: 'planos',
    url: 'https://solverone.com.br/radar-one/',
    color: '164 196 166',
    name: { pt: 'RadarONE', en: 'RadarONE' },
    desc: { pt: 'Acompanhamento político: indicadores, mandatos e eleições',
            en: 'Political monitoring: indicators, terms and elections' },
    spots: [[20, 515, 285, 200]],
    chip: { x: 48, y: 428, align: 'left' },
    thumb: [20, 515, 285, 200]
  },
  {
    id: 'bolinho',
    url: 'https://solverone.com.br/kids/',
    color: '198 255 61',
    name: { pt: 'Bolinho de Chuva', en: 'Rain Dumpling' },
    desc: { pt: 'Brincadeiras para criança e família: histórias, dança e jogos de movimento na TV',
            en: 'Family games: stories, dance and motion games on the TV' },
    spots: [[795, 612, 258, 108]],
    chip: { x: 815, y: 540, align: 'left' },
    thumb: [795, 612, 255, 110]
  },
  {
    id: 'cifras',
    url: 'https://marceloneco.github.io/cifras-violao/',
    color: '234 164 184',
    name: { pt: 'Cifras e Acordes', en: 'Guitar Chords' },
    desc: { pt: 'Cifras, troca de tom e dicionário de acordes',
            en: 'Chord sheets, key changes and a chord dictionary' },
    spots: [[478, 630, 322, 118]],
    chip: { x: 440, y: 580, align: 'left' },
    thumb: [478, 625, 320, 125]
  }
];

/* ---------- Textos em português e inglês ---------- */
const TEXT = {
  pt: {
    docTitle: 'Marcelo Freitas | Portal de Projetos',
    title: 'Portal de Projetos',
    hintStage: 'Clique em uma ilustração para abrir o app',
    hintList: 'Toque em um app para abrir',
    connect: 'Conecte-se comigo no',
    soon: 'Em breve',
    newTab: 'abre em nova aba',
    artAlt: 'Ilustração com o número 1 ao centro e os apps ao redor'
  },
  en: {
    docTitle: 'Marcelo Freitas | Project Portal',
    title: 'Project Portal',
    hintStage: 'Click an illustration to open its app',
    hintList: 'Tap an app to open it',
    connect: 'Connect with me on',
    soon: 'Coming soon',
    newTab: 'opens in a new tab',
    artAlt: 'Illustration with the number 1 at the center and the apps around it'
  }
};

/* ---------- Daqui para baixo é o funcionamento (não precisa mexer) ---------- */
const IMG_W = 1408, IMG_H = 768;
const pct = (v, total) => (v / total * 100).toFixed(3) + '%';

// janela da imagem com a proporção pedida, centrada no recorte e sem sair da imagem
function windowFor(r, aspect) {
  let [x, y, w, h] = r, W = w, H = h;
  if (w / h > aspect) H = w / aspect; else W = h * aspect;
  let X = x + w / 2 - W / 2, Y = y + h / 2 - H / 2;
  X = Math.max(0, Math.min(IMG_W - W, X));
  Y = Math.max(0, Math.min(IMG_H - H, Y));
  return [X, Y, W, H];
}
function sprite(el, r, aspect) {
  const [X, Y, W, H] = windowFor(r, aspect);
  el.style.backgroundSize = (IMG_W / W * 100).toFixed(3) + '% auto';
  const px = W >= IMG_W ? 0 : X / (IMG_W - W) * 100;
  const py = H >= IMG_H ? 0 : Y / (IMG_H - H) * 100;
  el.style.backgroundPosition = px.toFixed(3) + '% ' + py.toFixed(3) + '%';
}

const list = document.getElementById('apps');
const refs = [];

APPS.forEach((app, i) => {
  const a = document.createElement('a');
  a.className = 'app';
  a.href = app.url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.style.setProperty('--c', app.color);
  a.style.setProperty('--d', (i * 0.9).toFixed(2) + 's');

  app.spots.forEach(([x, y, w, h]) => {
    const s = document.createElement('span');
    s.className = 'spot';
    s.setAttribute('aria-hidden', 'true');
    s.style.left = pct(x, IMG_W); s.style.top = pct(y, IMG_H);
    s.style.width = pct(w, IMG_W); s.style.height = pct(h, IMG_H);
    a.appendChild(s);
  });

  const t = document.createElement('span');
  t.className = 'thumb';
  t.setAttribute('aria-hidden', 'true');
  sprite(t, app.thumb, 16 / 10);
  a.appendChild(t);

  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.style.top = pct(app.chip.y, IMG_H);
  if (app.chip.align === 'right') chip.style.right = pct(IMG_W - app.chip.x, IMG_W);
  else chip.style.left = pct(app.chip.x, IMG_W);
  chip.innerHTML =
    '<span class="name"><span class="nm"></span><span class="go" aria-hidden="true">→</span></span>' +
    (app.soon ? '<span class="badge"></span>' : '') +
    '<span class="desc"></span>';
  a.appendChild(chip);

  list.appendChild(a);
  refs.push({ app, a, nm: chip.querySelector('.nm'), desc: chip.querySelector('.desc'), badge: chip.querySelector('.badge') });
});

sprite(document.getElementById('hero'), [430, 150, 560, 440], 560 / 440);

/* ---------- Troca de idioma ---------- */
function setLang(lang) {
  if (!TEXT[lang]) lang = 'pt';
  const T = TEXT[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = T.docTitle;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = T[el.dataset.i18nAlt]; });
  refs.forEach(({ app, a, nm, desc, badge }) => {
    nm.textContent = app.name[lang];
    desc.textContent = app.desc[lang];
    if (badge) badge.textContent = T.soon;
    a.setAttribute('aria-label',
      app.name[lang] + ' — ' + app.desc[lang] + (app.soon ? ' (' + T.soon + ')' : '') + ' — ' + T.newTab);
  });
  document.querySelectorAll('.lang button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  try { localStorage.setItem('portal-lang', lang); } catch (e) {}
}

document.querySelectorAll('.lang button').forEach(b => {
  b.addEventListener('click', () => setLang(b.dataset.lang));
});

let start = 'pt';
try {
  const saved = localStorage.getItem('portal-lang');
  if (saved) start = saved;
  else if (!(navigator.language || 'pt').toLowerCase().startsWith('pt')) start = 'en';
} catch (e) {}
setLang(start);

# Portal de Projetos — pendências (lista oficial e viva)

Lista do que ainda falta neste repositório. Item novo entra no fim, com o próximo número (números não mudam nem são
reaproveitados). Criada em 08/Dez/2026, na rodada única de varredura do código (decisão do dono, 08/Dez/2026, registrada em
`rootify-one/docs/PENDENCIAS-DO-DONO.md`, D25). A varredura só anota diferenças em relação à diretriz geral
(`rootify-one/diretrizes/DIRETRIZES-GERAIS.md`, "Definição de pronto", ponto 7); nada foi consertado.

**Situações:** 🟡 aberta · 🔵 em andamento · ⏸ aguardando decisão do dono · ✅ feita (com a versão)

| # | Pendência | Origem | Situação |
|---|---|---|---|
| 1 | Sem `arquitetura.json` (manifesto do ArchONE): quando ele for criado, os endereços de fora listados abaixo entram nele e as diferenças são conferidas de novo. Endereços de fora encontrados: `fonts.googleapis.com` e `fonts.gstatic.com` (fontes do Google em `index.html`) e `www.toptal.com` (selo em `index.html` e `teste/toptal-badge.js`). | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | 🟡 aberta |
| 2 | Fontes do Google carregadas de fora (`fonts.googleapis.com`): a diretriz prefere hospedar o que dá para hospedar; decidir se as fontes passam para a pasta do site. | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | 🟡 aberta |
| 3 | Sem cabeçalho de segurança `Content-Security-Policy` no `index.html` (os apps com o módulo comum têm). | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | ✅ feita na versão 2.8 (31/Dez/2026; ficha `docs/specs/protecao-de-conteudo.md`, teste `node teste/protecao-de-conteudo.js`). Fora: páginas pequenas de encaminhamento |
| 4 | Cópia do `recursos.js` está igual ao master do `rootify-one` (1.1.0) — nada a fazer; o Portal não usa `diretrizes.js`, `cofre.js` nem os outros masters, então não há mais cópias a conferir. | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | 🟡 aberta |
| 5 | **Página de encaminhamento do endereço antigo do MoneyTRIO** (`investify-me/index.html`): o repositório `investify-me` vai se chamar `moneytrio` (tabela aprovada pelo dono em 11/Dez/2026; plano em `arch-one/docs/renomear-repositorios.md`) e o GitHub Pages não encaminha o endereço antigo do projeto. A pasta leva `solverone.com.br/investify-me/` para `https://moneytrio.solverone.com.br/`, mantendo `?query` e `#hash`, com link em PT e EN; sem JavaScript encaminha também, só para a página inicial (sem `?query` e `#hash`). Sem `sw.js`: desligar o service worker antigo do MoneyTRIO fica para a conversa do MoneyTRIO decidir. Teste: `node teste/investify-me.js` (12 conferências; visto falhando sem a página). | Pedido da conversa do MoneyTRIO na Ponte e "pode sim" do dono (11/Dez/2026); feito pela conversa do ArchONE (mapa vivo) | ✅ feita (11/Dez/2026) |

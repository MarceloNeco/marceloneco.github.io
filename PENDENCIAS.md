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
| 3 | Sem cabeçalho de segurança `Content-Security-Policy` no `index.html` (os apps com o módulo comum têm). | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | 🟡 aberta |
| 4 | Cópia do `recursos.js` está igual ao master do `rootify-one` (1.1.0) — nada a fazer; o Portal não usa `diretrizes.js`, `cofre.js` nem os outros masters, então não há mais cópias a conferir. | Varredura única do código (conversa de diretrizes, `rootify-one`, decisão do dono de 08/Dez/2026) | 🟡 aberta |

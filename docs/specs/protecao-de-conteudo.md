# Ficha: regra de proteção de conteúdo no Portal

Data: 31/12/2026 · Origem: pendência 3 deste repositório e item M7 do plano da frente Segurança (`frentes/passagens/seguranca.md`)
Situação: construída em ramo separado; só vai para a `main` com o "pode" do dono.

## Para que serve

O Portal mora no mesmo endereço de vários apps (`solverone.com.br`), e o navegador guarda os dados de todos eles juntos. Se
alguém conseguisse pôr um programa estranho no Portal, esse programa alcançaria os dados guardados pelos outros apps no
aparelho. A regra (`Content-Security-Policy`) manda o navegador rodar só os programas que são do próprio site.

## O que muda

- RN-1: o `index.html` declara a regra no começo da página, antes de qualquer arquivo.
- RN-2: programas só do próprio site; nada escrito dentro da página, nada de outro endereço.
- RN-3: letras do Google continuam permitidas (só estilo e fonte); imagens só do próprio site.
- RN-4: por causa da RN-2, a lista de apps e o funcionamento saem de dentro do `index.html` e vão, iguais, para `portal.js`.
- RN-5: nada muda para quem usa: mesma aparência, mesmos links, mesmos textos.

## Critérios de aceite

- CA-1: Dado o Portal, quando abre, então a regra existe e não libera programa escrito na página nem de outro endereço.
- CA-2: Dado um programa estranho posto na página (dentro dela, num atributo ou vindo de fora), quando a página o recebe, então ele
  não roda.
- CA-3: Dado o uso normal no celular e no computador, quando a pessoa abre, troca o idioma e liga o selo, então os 6 apps, os
  links e os textos aparecem e o navegador não bloqueia nada.
- CA-4: Dado o app em manutenção pelo RootifyONE, quando abre, então a tela de manutenção aparece como antes.

## A regra, por inteiro

`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self'
https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`

## Limite conhecido

"Do próprio site" inclui os programas dos outros apps publicados em `solverone.com.br`. A regra segura programa vindo de fora ou
escrito na página, não um arquivo já publicado por outro app no mesmo endereço.

## Fora desta versão

As páginas pequenas de encaminhamento (`tv/`, `investify-me/`, `bolinho-de-chuva/`, `rootify-one/`); proteção contra moldura de
outro site, que o GitHub Pages não deixa configurar; trazer as letras do Google para dentro do site (pendência 2).

## Desempenho desde o desenho

Um arquivo pequeno a mais (`portal.js`, cerca de 9 KB) no lugar do mesmo texto dentro da página. Sem banco e sem lista que cresce.

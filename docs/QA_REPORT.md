# Relatório de qualidade (18/12/2026)

Ambiente: build de produção (`next build` + `next start`) local, Chrome 1440 px e Pixel 7. Medições reais; nenhum número estimado.

## Testes automatizados — Playwright

`npm run test:e2e` → **48 aprovados, 0 falhas** (24 cenários × desktop e celular):

- 15 páginas públicas: status 200, um único `h1`, imagens com `alt`, sem rolagem horizontal, sem erro de JavaScript e **zero violações axe WCAG 2.0/2.1/2.2 A e AA** (o mapa Leaflet é excluído da varredura).
- Piloto não indexável (`X-Robots-Tag` e `robots.txt`).
- Indicadores calculados; filtros da central legislativa sem JavaScript; link para o processo oficial no SPL.
- Exportação CSV; mapa com marcadores; formulário de contato (validação e não armazenamento no piloto); agenda .ics; página 404; painel sem banco.

Durante os testes foram corrigidos: contraste do verde em texto pequeno (ver BRAND_GUIDELINES), `aria-pressed` inválido em links, ordem de títulos, legenda de gráfico amarela sobre branco, menu do cabeçalho quebrando linha em 1440 px, título de iniciativa cortado nos cartões.

## Banco de dados

Migração e seed executados em PostgreSQL 16 local com stubs de `auth`/`storage`: sem erros; RLS confirmada (anônimo não grava e só lê publicado; editor não publica; revisor publica; link de notícia duplicado bloqueado; contatos invisíveis ao público).

## Lighthouse 12 (celular, limitação padrão de rede e CPU)

| Página | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | --- | --- | --- | --- |
| Início | 93–95 | 100 | 100 | 69* |
| Atividade legislativa | 93 | 98 → corrigido | 100 | 69* |
| Proposição | 93 | 100 | 100 | 69* |
| Mandato em números | 97 | 100 | 100 | 69* |
| Bairros | 91 | 100 | 96 | 69* |

Desktop: desempenho 99–100 nas páginas medidas. \*SEO 69 apenas porque o piloto é **intencionalmente noindex**; com `NEXT_PUBLIC_SITE_MODE=production` o bloqueio sai. Bairros perde em boas práticas por requisições dos tiles do mapa. Os números podem variar entre medições e serão diferentes na Vercel; refazer após o deploy.

## Responsividade

Capturas em 360, 390, 430, 768, 1024, 1440 e 1920 px de início, central legislativa, proposição, números, bairros, iniciativa e contato em `docs/screenshots/` (`npm run test:shots`). No ambiente de teste os tiles do OpenStreetMap não carregam (rede restrita), por isso o mapa aparece sem fundo nas capturas; no navegador comum ele carrega normalmente.

## Não testado / pendente

- Painel administrativo com banco real (depende do projeto Supabase): login, convite, upload, importação. A lógica de importação foi validada contra o CSV oficial (984 registros idênticos à base).
- Leitores de tela reais (NVDA/VoiceOver) e teste com usuários.
- Lighthouse no endereço da Vercel.

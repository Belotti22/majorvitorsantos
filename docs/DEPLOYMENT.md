# Publicação, banco, domínio e custos

## Piloto (atual)

- Vercel, projeto `major-vitor-santos-portal`, deploy automático a cada push na branch `main`.
- `NEXT_PUBLIC_SITE_MODE` diferente de `production` ⇒ cabeçalho `X-Robots-Tag: noindex`, meta robots noindex e `robots.txt` bloqueando tudo.
- Sem Supabase: o site usa a base verificada do repositório; painel mostra aviso; formulário não armazena dados.

## Ativar o Supabase (exige sua ação)

1. Criar projeto em supabase.com (região São Paulo, plano gratuito para testes).
2. SQL Editor: executar `supabase/migrations/20261218000001_init.sql` e depois `supabase/seed.sql` (gerado por `npm run seed:build`). Ambos foram testados em PostgreSQL 16 local: 984 proposições, 6.972 autorias, 8 iniciativas, 10 notícias, 5 compromissos, RLS e bloqueio de publicação por editor verificados.
3. Vercel > Settings > Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (somente servidor), `IP_HASH_SALT`, `NEXT_PUBLIC_SITE_URL`. Redeploy.
4. Criar o primeiro administrador (ADMIN_GUIDE).

## Migração para o domínio oficial (quando aprovado)

1. Revisar todo o conteúdo publicado e o QA_REPORT.
2. Vercel > Domains: adicionar `majorvitorsantos.com.br` e `www`. Ajustar DNS no provedor atual conforme a Vercel indicar (registro A/ALIAS e CNAME). Planejar a janela de troca, pois o site atual sai do ar no momento da mudança de DNS.
3. Definir `NEXT_PUBLIC_SITE_URL=https://majorvitorsantos.com.br` e `NEXT_PUBLIC_SITE_MODE=production`; atualizar Site URL e Redirect URLs no Supabase.
4. Criar redirecionamentos 301 das URLs antigas do WordPress mais acessadas para as novas (em `next.config.ts > redirects`).
5. Enviar o sitemap ao Google Search Console.

## Estimativa de custos (preços públicos em dez/2026, em dólar, sem impostos)

| Item | Piloto | Produção recomendada |
| --- | --- | --- |
| Vercel | Hobby: US$ 0 | Pro: US$ 20/mês por membro desenvolvedor (Hobby é voltado a uso pessoal) |
| Supabase | Free: US$ 0 (pausa após 1 semana sem uso, sem backup automático, 500 MB) | Pro: a partir de US$ 25/mês (sem pausa, backups diários) |
| Domínio .com.br | já existente | renovação anual no Registro.br |
| Mapas (OpenStreetMap) e fontes | US$ 0 | US$ 0 |

Total estimado em produção: cerca de US$ 45/mês. Nenhum serviço pago foi contratado.

# Arquitetura

## Visão geral

```
data/                      Base oficial verificada (JSON) + CSV bruto do SPL
  raw/spl_autor235_2026-12-18.csv
  legislative_records.json  984 proposições normalizadas
  bill_outcomes.json        Etapas verificadas na tramitação (leis, vetos, retiradas…)
  neighborhoods.json        103 bairros, 95 com coordenadas aproximadas
scripts/                   import_spl_csv.py (carga inicial) · build-seed.ts (gera seed.sql)
supabase/                  migrations/ (schema, RLS, auditoria, storage) · seed.sql
src/
  proxy.ts                 Protege /admin (sessão Supabase) — convenção "proxy" do Next 16
  lib/
    legislative.ts         Enriquecimento: etapa, lei, rótulos, linguagem simples
    stats.ts               Indicadores calculados dos registros (nada fixo no código)
    filters.ts             Filtros/ordenação no servidor (funcionam sem JavaScript)
    repo.ts                Acesso a dados: Supabase (somente publicado) ou base versionada
    spl-csv.ts             Leitor do CSV oficial usado pelo painel (porta do script Python)
    content.ts             Conteúdo editorial inicial com fontes (bio, iniciativas, notícias, agenda)
    admin/                 Sessão, configuração das tabelas e server actions do painel
  app/(site)/              Páginas públicas
  app/admin/               Login, recuperação de senha e painel (route group "(painel)")
  app/api/                 CSV de dados abertos, contato, agenda .ics
  components/              UI, layout, gráficos (carregados sob demanda), mapa (cliente)
e2e/                       Testes Playwright + capturas
```

## Dados

`repo.ts` decide a origem: com `NEXT_PUBLIC_SUPABASE_URL` e a chave anônima configuradas, lê do banco apenas o que está **publicado** (garantido por RLS); se o banco falhar ou estiver vazio, usa a base versionada. Assim o piloto funciona sem banco e a troca para o Supabase não exige mudança de código.

Páginas são geradas estaticamente/ISR (`revalidate = 3600`). Ações do painel chamam `revalidatePath` para refletir publicações na hora.

## Rotas públicas

`/`, `/sobre`, `/atividade-legislativa` (+ `/[id]`), `/mandato-em-numeros`, `/projetos` (+ `/[slug]`), `/noticias` (+ `/[slug]`), `/bairros`, `/transparencia`, `/agenda`, `/contato`, `/busca`, `/privacidade`, `/acessibilidade`, `sitemap.xml`, `robots.txt`.

APIs: `/api/dados/proposicoes.csv` (aceita os mesmos filtros da central), `/api/agenda` (.ics, `?id=` para um compromisso), `/api/contato` (POST, validação Zod, honeypot, tempo mínimo, limite por IP).

## Painel `/admin`

Login e recuperação por Supabase Auth; perfis em `profiles` (admin, editor, revisor). Fluxo Rascunho → Em revisão → Aprovado → Publicado (e Arquivado), com bloqueio duplo: a interface só mostra transições permitidas e o gatilho `guard_publication` no banco impede editor de aprovar/publicar. Toda alteração é registrada em `audit_logs` por gatilho. Uploads vão para os buckets `documentos` e `midia`.

## Decisões

- **Sem sincronização automática do SPL:** o sistema da Câmara (Cloudflare) bloqueia IPs de servidor. A atualização é por importação manual do CSV oficial no painel, com novos registros entrando em revisão. Ver DATA_SOURCES.
- **Leaflet + OpenStreetMap** em vez de serviço pago de mapas; tiles com atribuição.
- **Gráficos Recharts** carregados só quando entram na tela (melhora o celular).

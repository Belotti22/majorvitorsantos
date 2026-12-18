# Portal oficial do Vereador Major Vitor Santos

Portal institucional do mandato do vereador Major Vitor Santos (Câmara Municipal de Santo André, 19ª Legislatura, 2025–2028): atividade legislativa com fonte oficial, painel de indicadores, iniciativas, notícias, mapa dos bairros, agenda pública, transparência, contato e painel administrativo com fluxo editorial.

> Versão piloto: publicada em endereço de teste da Vercel, **não indexada** por buscadores. O site oficial atual e o domínio não foram alterados.

## Como rodar

```bash
npm install
cp .env.example .env.local   # opcional: sem Supabase o portal usa a base em /data
npm run dev                  # http://localhost:3000
```

| Comando | O que faz |
| --- | --- |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` · `npm run typecheck` | Qualidade de código |
| `npm run test:e2e` | 48 testes Playwright (desktop + celular) com verificação WCAG 2.2 AA (axe) |
| `npm run test:shots` | Capturas em 360, 390, 430, 768, 1024, 1440 e 1920 px (`docs/screenshots`) |
| `npm run seed:build` | Gera `supabase/seed.sql` a partir da base verificada |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide · Recharts · Leaflet/OpenStreetMap · Supabase (Postgres, Auth, Storage, RLS) · Zod · Playwright · Vercel.

## Documentação

- [ARCHITECTURE](docs/ARCHITECTURE.md) — estrutura, camadas de dados e rotas
- [DATA_SOURCES](docs/DATA_SOURCES.md) — fontes, cobertura e limitações dos dados
- [BRAND_GUIDELINES](docs/BRAND_GUIDELINES.md) — aplicação do manual de marca no site
- [ADMIN_GUIDE](docs/ADMIN_GUIDE.md) — primeiro administrador, perfis, fluxo editorial, importação
- [DEPLOYMENT](docs/DEPLOYMENT.md) — Vercel, Supabase, domínio e custos
- [SECURITY](docs/SECURITY.md) — segurança, LGPD e segredos
- [QA_REPORT](docs/QA_REPORT.md) — testes, acessibilidade e desempenho medidos
- [PROGRESS](docs/PROGRESS.md) — o que foi feito e o que falta

# Progresso

## Concluído

- Análise do site atual e das fontes oficiais; coleta das 984 proposições (CSV oficial do SPL, 18/12/2026) e curadoria da tramitação de 35 projetos.
- Portal Next.js com 15 páginas públicas, busca, dados abertos em CSV, agenda .ics, mapa de bairros, SEO técnico (metadados, Open Graph, JSON-LD, breadcrumbs, sitemap) e modo piloto noindex.
- Painel `/admin` com Supabase Auth, perfis, fluxo editorial, agendamento, uploads, importação do CSV oficial, exportação CSV, usuários, contatos e auditoria.
- Schema Supabase com RLS, auditoria e storage + seed gerado da base verificada (testados em Postgres local).
- Testes Playwright + axe, Lighthouse, capturas responsivas e documentação.

## Depende de você

1. Criar o projeto Supabase e cadastrar as chaves na Vercel (DEPLOYMENT).
2. Confirmar e-mail, WhatsApp e horário oficiais do gabinete.
3. Fornecer a versão positiva da logo (para fundos claros), se desejar.
4. Autorizar a coleta de contatos (após definir encarregado LGPD e retenção).
5. Revisar conteúdo e autorizar a migração para o domínio oficial.

## Próximos passos sugeridos

- Ações nos bairros com fotos autorizadas; galeria de mídia.
- Mais notícias do acervo do site atual (com resumo próprio).
- Lighthouse e testes no endereço final; testes com leitores de tela.

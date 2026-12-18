# Segurança e proteção de dados

## Segredos

- Nenhuma senha, token ou chave no repositório. `.env*` ignorado pelo Git (exceto `.env.example`, sem valores).
- `SUPABASE_SERVICE_ROLE_KEY` só existe no servidor (Vercel); nunca tem prefixo `NEXT_PUBLIC_`.
- Usuários do painel definem a própria senha por convite; recuperação por link de e-mail (resposta igual exista ou não a conta).

## Aplicação

- Cabeçalhos: Content-Security-Policy, HSTS, X-Frame-Options SAMEORIGIN, X-Content-Type-Options, Referrer-Policy, Permissions-Policy; `poweredByHeader` desligado.
- `/admin` protegido no proxy (sessão Supabase) e em cada página/ação (`requireStaff`), com `no-store` e `noindex`.
- Entradas validadas com Zod; links de conteúdo exigem `https://`; uploads limitados a PDF/PNG/JPG/WebP até 10 MB.
- CSV exportado neutraliza fórmulas (proteção contra CSV injection).
- Contato: honeypot, tempo mínimo de preenchimento, limite de 5 envios/10 min por IP; IP guardado só como hash com sal.

## Banco (RLS)

- Público lê apenas conteúdo `published` (e com data de agendamento vencida).
- Equipe lê tudo; editor cria/edita; aprovar/publicar exige revisor/admin (gatilho `guard_publication`); excluir só admin.
- `contact_requests`: sem leitura pública; inserção só pela API do servidor; leitura só admin.
- `audit_logs`: gatilho registra INSERT/UPDATE/DELETE com antes/depois; leitura só admin.

## LGPD

- Piloto não coleta dados de cidadãos (`CONTACT_COLLECTION_ENABLED=false`).
- Política de privacidade em `/privacidade`: finalidade restrita ao atendimento; proibido uso eleitoral ou segmentação política.
- Mapa e ações nos bairros não exibem endereços de pessoas nem dados pessoais.
- Sem cookies de rastreamento ou publicidade.

## Pendências recomendadas antes da produção

- Encarregado (DPO) e prazo de retenção definidos pelo gabinete.
- Ativar MFA para administradores no Supabase.
- Limite de envio distribuído (o atual é por instância) caso o volume de contatos cresça.

# Guia do painel administrativo

Endereço: `/admin`. Funciona depois que o Supabase estiver configurado (ver DEPLOYMENT). Antes disso, mostra um aviso de configuração.

## Primeiro administrador (seguro, sem compartilhar senha)

1. No painel do Supabase: **Authentication > Users > Add user > Send invitation**, com o e-mail do administrador. A pessoa recebe o convite e define a própria senha.
2. No **SQL Editor** do Supabase, rode (troque o e-mail e o nome):
   ```sql
   insert into public.profiles (id, full_name, role)
   select id, 'Nome do Administrador', 'admin' from auth.users where email = 'email@exemplo.com';
   ```
3. Em **Authentication > URL Configuration**, cadastre o endereço do portal em *Site URL* e `https://SEU-ENDERECO/admin/auth/callback` em *Redirect URLs*.
4. Acesse `/admin/login`. Demais pessoas são convidadas pelo próprio painel em **Usuários**.

Nunca envie senhas ou chaves por mensagem, e-mail ou GitHub.

## Perfis

| Perfil | Pode |
| --- | --- |
| Editor | Criar e editar rascunhos, enviar para revisão, enviar arquivos |
| Revisor | Tudo do editor + aprovar, publicar, despublicar, arquivar e importar CSV |
| Administrador | Tudo + usuários, mensagens de contato e histórico de auditoria |

## Fluxo editorial

Rascunho → Em revisão → Aprovado → Publicado. Só revisor ou administrador aprova e publica (regra aplicada na interface **e** no banco). Notícias e iniciativas aceitam **agendamento** (campo "Agendar publicação para"): depois de publicadas, só aparecem a partir da data. Conteúdo arquivado sai do site e pode ser restaurado como rascunho.

Pré-visualização: a página de edição mostra o resumo como ficará no cartão; depois de publicado, há link direto para a página pública.

## Cadastros disponíveis

Notícias, Iniciativas, Agenda, Proposições (curadoria: etapa, nota da tramitação, lei, tema, bairro, descrição simples, PDF), Documentos (upload de PDF/imagem até 10 MB), Ações nos bairros (sem dados pessoais). Todos com exportação CSV.

Regras de conteúdo: notícia sempre com resumo próprio e link original (links repetidos são bloqueados); imagens só com autorização de uso; resultado de iniciativa só com comprovação; agenda só com compromissos públicos.

## Atualizar as proposições

Ver passo a passo em **Importar / exportar** e em DATA_SOURCES. Novos registros entram em revisão e precisam ser publicados por um revisor.

## Mensagens de contato

Ficam desativadas no piloto. Para ativar: configurar Supabase e `CONTACT_COLLECTION_ENABLED=true` na Vercel, depois de aprovar a política de privacidade. Só administradores leem as mensagens; uso exclusivo para atendimento.

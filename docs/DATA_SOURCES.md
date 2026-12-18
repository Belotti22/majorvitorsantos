# Fontes e cobertura dos dados

Regra do projeto: **nenhum dado inventado**. Onde a fonte oficial não informa, o portal exibe "Informação não localizada na fonte oficial".

## Fontes

| Fonte | Uso | Acesso |
| --- | --- | --- |
| SPL Online (Ágape) — consulta de produção do autor id 235: https://santoandre.splonline.com.br/consulta-producao.aspx?autor=235 | Todas as proposições | Exportação CSV oficial em 18/12/2026 |
| SPL Online — processo `processo.aspx?id=<ID>` | Tramitação de projetos (leis, vetos, retiradas) | Consulta manual pelo navegador |
| SPL Online — ficha do parlamentar `parlamentar.aspx?id=51` | Biografia, mandato, comissão, telefone, gabinete | Consulta manual |
| Site atual majorvitorsantos.com.br | Notícias do mandato (resumidas com link) e celular do gabinete | Consulta manual |
| Diário do Grande ABC, ABC do ABC | Matérias de imprensa (resumo próprio + link) | Consulta manual |
| OpenStreetMap / Nominatim | Centróides aproximados de bairros | Consulta em 18/12/2026 |

## Cobertura (base verificada em 18/12/2026)

- **984 proposições** em que o vereador é autor ou coautor (de 29/06/2023 a 01/12/2026). **977** protocoladas no mandato (desde 01/01/2025); **7** de 2023, antes da posse, exibidas só em "Todo o histórico".
- No mandato: 556 indicações, 157 requerimentos de inclusão na Ordem do Dia, 152 requerimentos, 51 projetos de lei, 36 emendas, 11 votos, 9 moções, 2 projetos de decreto legislativo, 2 de resolução, 1 proposta de emenda à Lei Orgânica.
- Situação oficial: 739 tramitando, 245 arquivadas.
- **Etapas verificadas manualmente em 35 projetos**: 8 convertidos em lei (sancionados ou promulgados, incluindo coautorias), 2 decretos legislativos, 3 vetados, 4 aprovados em 1ª votação, 1 rejeitado, 12 retirados, 4 arquivados, 1 em tramitação com nota. Detalhes em `data/bill_outcomes.json`.
- **Bairros:** 630 proposições do mandato citam bairro na ementa (103 bairros distintos; 95 com coordenada aproximada). 8 nomes sem correspondência segura no OSM ficaram sem coordenada e aparecem só na lista.
- Temas: classificados por regras públicas (`scripts/import_spl_csv.py` / `src/lib/spl-csv.ts`) aplicadas à ementa; revisáveis no painel.

## Não localizado

- E-mail oficial, WhatsApp institucional e horário de atendimento do gabinete.
- Ano de formatura na AMAN, funções no Exército, condecorações.
- Emendas impositivas, recursos destinados ou valores: nenhuma fonte comprovada; o portal não exibe valores.
- Execução pela Prefeitura das indicações (o SPL só registra a resposta, quando existe).

## Conteúdo excluído deliberadamente

Cobertura de pré-candidatura/candidatura a deputado federal, atos político-partidários (ex.: Avenida Paulista, pró-anistia) e qualquer pedido de voto: incompatíveis com um portal institucional de mandato. Assinaturas de campanha do manual de marca também não são usadas.

## Atualização

O SPL está atrás do Cloudflare e **bloqueia acessos automatizados de servidores** (testado no container de nuvem e na VM). Não contornamos esse bloqueio. Rotina recomendada (semanal):

1. Abrir a consulta de produção no navegador e baixar `DOWNLOAD > CSV`.
2. Em `/admin/importar`, simular e depois importar. Novos registros entram **em revisão**; existentes têm situação, fase e setor atualizados, preservando a curadoria.
3. Para projetos com mudança relevante (aprovação, veto, sanção), conferir a tramitação no SPL e atualizar etapa e nota no painel.

Observação técnica: o CSV vem em Windows-1252 com quebras de linha sem aspas dentro da ementa; o leitor reconstrói os registros pelo padrão de início de linha. O leitor TypeScript corrigiu a posição de aspas em 8 ementas que o script Python original havia deslocado; a base foi atualizada.

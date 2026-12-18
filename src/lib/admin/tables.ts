import { CATEGORY_LABELS, STAGE_LABELS } from "@/lib/legislative";
import { EVENT_TYPE_LABELS, NEWS_CATEGORY_LABELS, NEWS_KIND_LABELS } from "@/lib/content";
import { PROJECT_STATUS } from "@/components/ui/ProjectStatus";

export type FieldType = "text" | "textarea" | "date" | "time" | "datetime" | "url" | "number" | "select" | "checkbox" | "tags" | "numtags" | "file" | "image";
export interface Field { name: string; label: string; type: FieldType; required?: boolean; options?: Record<string, string>; help?: string; bucket?: string }
export interface TableConfig {
  table: string; label: string; singular: string; key: string; titleCol: string; dateCol?: string;
  listCols: { name: string; label: string }[]; fields: Field[]; canCreate: boolean; publicPath?: (row: Record<string, unknown>) => string;
}

const cat = Object.fromEntries(Object.entries(CATEGORY_LABELS));
const projStatus = Object.fromEntries(Object.entries(PROJECT_STATUS).map(([k, v]) => [k, v.label]));

export const TABLES: Record<string, TableConfig> = {
  news: {
    table: "news", label: "Notícias", singular: "notícia", key: "slug", titleCol: "title", dateCol: "date", canCreate: true,
    publicPath: (r) => `/noticias/${r.slug}`,
    listCols: [{ name: "kind", label: "Tipo" }, { name: "outlet", label: "Veículo" }, { name: "date", label: "Data" }],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Endereço (slug)", type: "text", required: true, help: "Letras minúsculas, números e hífens. Ex.: lei-escudo-inteligencia" },
      { name: "kind", label: "Tipo", type: "select", required: true, options: NEWS_KIND_LABELS },
      { name: "outlet", label: "Veículo / fonte", type: "text", required: true },
      { name: "date", label: "Data da publicação original", type: "date", required: true },
      { name: "category", label: "Tema", type: "select", options: NEWS_CATEGORY_LABELS },
      { name: "summary", label: "Resumo próprio (não copie o texto original)", type: "textarea", required: true },
      { name: "url", label: "Link da publicação original", type: "url", required: true, help: "Links duplicados são bloqueados automaticamente." },
      { name: "image_url", label: "Imagem (somente com autorização de uso)", type: "image", bucket: "midia" },
      { name: "image_credit", label: "Crédito da imagem", type: "text" },
      { name: "related_record_ids", label: "IDs SPL das proposições relacionadas", type: "numtags" },
      { name: "related_projects", label: "Slugs das iniciativas relacionadas", type: "tags" },
      { name: "publish_at", label: "Agendar publicação para", type: "datetime", help: "Opcional. Depois de publicado, só aparece a partir desta data." },
    ],
  },
  projects: {
    table: "projects", label: "Iniciativas", singular: "iniciativa", key: "slug", titleCol: "title", canCreate: true,
    publicPath: (r) => `/projetos/${r.slug}`,
    listCols: [{ name: "project_status", label: "Situação" }, { name: "category", label: "Tema" }],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Endereço (slug)", type: "text", required: true },
      { name: "category", label: "Tema", type: "select", options: cat },
      { name: "project_status", label: "Situação real", type: "select", required: true, options: projStatus },
      { name: "status_note", label: "Detalhe da situação (com data)", type: "text" },
      { name: "summary", label: "Resumo", type: "textarea", required: true },
      { name: "context", label: "Contexto", type: "textarea" },
      { name: "problem", label: "Problema identificado", type: "textarea" },
      { name: "objective", label: "Objetivo", type: "textarea" },
      { name: "proposal", label: "Proposta", type: "textarea" },
      { name: "role", label: "Papel do vereador e dos demais órgãos", type: "textarea" },
      { name: "results", label: "Resultados comprovados", type: "textarea", help: "Sem comprovação, escreva: Informação não localizada na fonte oficial." },
      { name: "organs", label: "Órgãos envolvidos", type: "tags" },
      { name: "record_ids", label: "IDs SPL das proposições", type: "numtags" },
      { name: "image_url", label: "Imagem", type: "image", bucket: "midia" },
      { name: "image_alt", label: "Descrição da imagem (acessibilidade)", type: "text" },
      { name: "featured", label: "Destaque na página inicial", type: "checkbox" },
      { name: "publish_at", label: "Agendar publicação para", type: "datetime" },
    ],
  },
  events: {
    table: "events", label: "Agenda", singular: "compromisso", key: "id", titleCol: "title", dateCol: "start_date", canCreate: true,
    publicPath: () => "/agenda",
    listCols: [{ name: "type", label: "Tipo" }, { name: "start_date", label: "Data" }, { name: "location", label: "Local" }],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "type", label: "Tipo", type: "select", required: true, options: EVENT_TYPE_LABELS },
      { name: "start_date", label: "Data", type: "date", required: true },
      { name: "start_time", label: "Horário (só se for público)", type: "time" },
      { name: "end_date", label: "Data de término", type: "date" },
      { name: "location", label: "Local", type: "text", required: true },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "source_url", label: "Fonte", type: "url" },
    ],
  },
  legislative_items: {
    table: "legislative_items", label: "Proposições", singular: "proposição", key: "id", titleCol: "summary", dateCol: "date", canCreate: false,
    publicPath: (r) => `/atividade-legislativa/${r.id}`,
    listCols: [{ name: "type", label: "Tipo" }, { name: "number", label: "Nº" }, { name: "year", label: "Ano" }, { name: "needs_review", label: "Revisar" }],
    fields: [
      { name: "plain_summary", label: "Descrição em linguagem simples (opcional)", type: "textarea", help: "Se vazio, o portal gera a descrição a partir da ementa oficial." },
      { name: "category", label: "Tema", type: "select", options: cat },
      { name: "neighborhood_slug", label: "Bairro (slug)", type: "text" },
      { name: "stage", label: "Etapa verificada", type: "select", options: STAGE_LABELS },
      { name: "stage_note", label: "Nota da tramitação (com data e fonte)", type: "textarea" },
      { name: "law", label: "Lei resultante", type: "text", help: "Ex.: Lei nº 10.880/2025" },
      { name: "law_date", label: "Data da lei", type: "date" },
      { name: "document_url", label: "Link do PDF oficial", type: "url" },
      { name: "needs_review", label: "Marcar como pendente de revisão", type: "checkbox" },
    ],
  },
  documents: {
    table: "documents", label: "Documentos", singular: "documento", key: "id", titleCol: "title", canCreate: true,
    listCols: [{ name: "kind", label: "Tipo" }],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "kind", label: "Tipo", type: "select", options: { documento: "Documento", relatorio: "Relatório", oficio: "Ofício", foto: "Fotografia" } },
      { name: "file_path", label: "Arquivo (PDF ou imagem, até 10 MB)", type: "file", bucket: "documentos" },
      { name: "external_url", label: "Ou link externo", type: "url" },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "record_id", label: "ID SPL relacionado", type: "number" },
    ],
  },
  neighborhood_actions: {
    table: "neighborhood_actions", label: "Ações nos bairros", singular: "ação", key: "id", titleCol: "title", dateCol: "happened_at", canCreate: true,
    publicPath: () => "/bairros",
    listCols: [{ name: "neighborhood_slug", label: "Bairro" }, { name: "happened_at", label: "Data" }],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "neighborhood_slug", label: "Bairro (slug)", type: "text", required: true },
      { name: "happened_at", label: "Data", type: "date" },
      { name: "category", label: "Tema", type: "select", options: cat },
      { name: "description", label: "Descrição (sem dados pessoais)", type: "textarea" },
      { name: "record_id", label: "ID SPL relacionado", type: "number" },
      { name: "photo_url", label: "Foto (autorizada)", type: "image", bucket: "midia" },
      { name: "source_url", label: "Fonte", type: "url" },
    ],
  },
};

export const STATUS_LABELS: Record<string, string> = { draft: "Rascunho", review: "Em revisão", approved: "Aprovado", published: "Publicado", archived: "Arquivado" };
export const STATUS_TONE: Record<string, "cinza" | "amarelo" | "azul" | "verde"> = { draft: "cinza", review: "amarelo", approved: "azul", published: "verde", archived: "cinza" };

/** Transições do fluxo editorial e quem pode executá-las. */
export const TRANSITIONS: { from: string[]; to: string; label: string; publisher: boolean }[] = [
  { from: ["draft"], to: "review", label: "Enviar para revisão", publisher: false },
  { from: ["review"], to: "draft", label: "Devolver ao rascunho", publisher: false },
  { from: ["review"], to: "approved", label: "Aprovar", publisher: true },
  { from: ["approved"], to: "published", label: "Publicar", publisher: true },
  { from: ["published"], to: "approved", label: "Despublicar", publisher: true },
  { from: ["draft", "review", "approved", "published"], to: "archived", label: "Arquivar", publisher: true },
  { from: ["archived"], to: "draft", label: "Restaurar como rascunho", publisher: true },
];

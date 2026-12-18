import rawRecords from "../../data/legislative_records.json";
import outcomesFile from "../../data/bill_outcomes.json";
import neighborhoodsFile from "../../data/neighborhoods.json";
import categoryLabels from "../../data/categories.json";
import type { LegislativeRecord, Neighborhood, Stage } from "./types";

type Raw = Omit<LegislativeRecord, "stage" | "stageNote" | "law" | "lawDate" | "preMandate">;
type Outcome = { stage: Stage; law?: string; lawDate?: string; note?: string };

export const MANDATE_START = "2025-01-01";
export const DATA_VERIFIED_AT = "2026-12-18";
export const DATA_SOURCE_LABEL = "SPL Online — Câmara Municipal de Santo André";
export const DATA_SOURCE_URL = "https://santoandre.splonline.com.br/consulta-producao.aspx?autor=235";
export const NOT_FOUND = "Informação não localizada na fonte oficial";

export const CATEGORY_LABELS = categoryLabels as Record<string, string>;

const outcomes = (outcomesFile as { outcomes: Record<string, Outcome> }).outcomes;

function deriveStage(r: Raw): { stage: Stage; note: string | null; law: string | null; lawDate: string | null } {
  const o = outcomes[String(r.id)];
  if (o) return { stage: o.stage, note: o.note ?? null, law: o.law ?? null, lawDate: o.lawDate ?? null };
  const phase = (r.phase ?? "").toLowerCase();
  if (r.situation === "Arquivado") return { stage: "arquivado", note: null, law: null, lawDate: null };
  if (r.kind === "indicacao" || r.kind === "requerimento") {
    if (phase.includes("ciência da resposta")) return { stage: "resposta_recebida", note: null, law: null, lawDate: null };
    if (phase.includes("aguardar resposta")) return { stage: "aguardando_resposta", note: null, law: null, lawDate: null };
  }
  return { stage: "tramitando", note: null, law: null, lawDate: null };
}

export const records: LegislativeRecord[] = (rawRecords as Raw[]).map((r) => {
  const s = deriveStage(r);
  return { ...r, stage: s.stage, stageNote: s.note, law: s.law, lawDate: s.lawDate, preMandate: r.date < MANDATE_START };
});

/** Registros do mandato (a partir de 01/01/2025), base dos indicadores. */
export const mandateRecords = records.filter((r) => !r.preMandate);

export const neighborhoods = neighborhoodsFile as Neighborhood[];

export function getRecord(id: number) {
  return records.find((r) => r.id === id) ?? null;
}

export const STAGE_LABELS: Record<Stage, string> = {
  lei: "Convertido em lei",
  decreto_legislativo: "Aprovado — decreto legislativo",
  vetado: "Aprovado e vetado pelo Executivo",
  aprovado_1: "Aprovado em 1ª votação",
  rejeitado: "Rejeitado",
  retirado: "Retirado pelo autor",
  arquivado: "Arquivado",
  tramitando: "Em tramitação",
  aguardando_resposta: "Aguardando resposta do Executivo",
  resposta_recebida: "Resposta recebida",
};

export const STAGE_TONE: Record<Stage, "verde" | "azul" | "amarelo" | "cinza" | "vermelho"> = {
  lei: "verde",
  decreto_legislativo: "verde",
  vetado: "amarelo",
  aprovado_1: "azul",
  rejeitado: "vermelho",
  retirado: "cinza",
  arquivado: "cinza",
  tramitando: "azul",
  aguardando_resposta: "azul",
  resposta_recebida: "verde",
};

export const KIND_LABELS: Record<string, string> = {
  projeto_lei: "Projetos de lei",
  indicacao: "Indicações",
  requerimento: "Requerimentos",
  requerimento_inclusao: "Requerimentos de inclusão",
  mocao: "Moções",
  emenda: "Emendas",
  voto: "Votos (pesar, aplauso, congratulações)",
  projeto_decreto: "Projetos de decreto legislativo",
  projeto_resolucao: "Projetos de resolução",
  emenda_lom: "Propostas de emenda à Lei Orgânica",
};

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" }) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("pt-BR", { ...opts, timeZone: "UTC" });
}

export function recordTitle(r: Pick<LegislativeRecord, "type" | "number" | "year">) {
  return `${r.type}${r.number ? ` nº ${r.number}` : ""}/${r.year}`;
}

/** Ementa em caixa normal para leitura (a fonte às vezes vem toda em maiúsculas). */
export function readableSummary(s: string) {
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
  if (letters.length > 20 && upper / letters.length > 0.8) {
    const lower = s.toLocaleLowerCase("pt-BR");
    return lower.charAt(0).toLocaleUpperCase("pt-BR") + lower.slice(1);
  }
  return s;
}

/** Resumo em linguagem acessível, derivado por regra da ementa oficial (sem inventar conteúdo). */
export function plainLanguage(r: LegislativeRecord): string {
  const base = readableSummary(r.summary)
    .replace(/^indicação ao excelentíssimo senhor prefeito,?\s*(e à sabesp,?\s*)?(sugerimos|sugerindo|solicita-se)\s*/i, "")
    .replace(/^requerimento de informações (sobre|quanto à|quanto ao)\s*/i, "")
    .replace(/,?\s*conforme inciso xvii do art\. 58 da lei orgânica do município\.?/i, "")
    .trim();
  const cap = base.charAt(0).toLocaleUpperCase("pt-BR") + base.slice(1);
  switch (r.kind) {
    case "indicacao":
      return `O vereador sugeriu à Prefeitura: ${cap} A execução depende do Poder Executivo.`;
    case "requerimento":
      return `O vereador pediu informações oficiais ao Executivo sobre: ${cap}`;
    case "requerimento_inclusao":
      return `Pedido, assinado em conjunto por vereadores, para incluir uma matéria na pauta de votação da sessão.`;
    case "projeto_lei":
      return `Proposta de lei apresentada à Câmara. ${cap}`;
    default:
      return cap;
  }
}

/** Texto curto para cartões: remove a fórmula de abertura da ementa e mantém o conteúdo oficial. */
export function cardSummary(r: LegislativeRecord): string {
  const s = readableSummary(r.summary)
    .replace(/^(indicação|requerimento)[^,]*?(prefeito|sabesp|enel)[^,]*,\s*(e à sabesp,?\s*)?(sugerimos|sugerindo|solicitamos|solicita-se|requer|requeiro)\s*(a|o|que)?\s*/i, "")
    .replace(/^requerimento de informações (sobre|quanto à|quanto ao|acerca d[aoe]s?)\s*/i, "")
    .replace(/,?\s*conforme inciso xvii do art\. 58 da lei orgânica do município\.?/i, "")
    .trim();
  return s.charAt(0).toLocaleUpperCase("pt-BR") + s.slice(1);
}

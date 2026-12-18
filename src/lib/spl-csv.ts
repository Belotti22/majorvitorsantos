/**
 * Leitor do CSV exportado pelo SPL Online (botão DOWNLOAD > CSV na consulta por autor).
 * Porta fiel de scripts/import_spl_csv.py, usada pelo painel administrativo.
 * O arquivo vem em Windows-1252 e com quebras de linha sem aspas dentro da ementa.
 */
import Papa from "papaparse";

export const MAJOR = "Ver. Major Vitor Santos";
const SOURCE_BASE = "https://santoandre.splonline.com.br/processo.aspx?id=";

const TYPE_MAP: Record<string, [string, string]> = {
  "Indicação": ["indicacao", "Indicação"],
  "Requerimento": ["requerimento", "Requerimento"],
  "Requerimento de Informações (art. 58)": ["requerimento", "Requerimento de Informações"],
  "Requerimento de Inclusão": ["requerimento_inclusao", "Requerimento de Inclusão na Ordem do Dia"],
  "Requerimento de Sessão Solene": ["requerimento", "Requerimento de Sessão Solene"],
  "Requerimento de Votos - Pesar": ["voto", "Voto de Pesar"],
  "Requerimento de Votos - Aplauso": ["voto", "Voto de Aplauso"],
  "Requerimento de Votos - Congratulações": ["voto", "Voto de Congratulações"],
  "Moção": ["mocao", "Moção"],
  "Projeto de Lei Ordinária": ["projeto_lei", "Projeto de Lei"],
  "Projeto de Lei Substitutivo de Comissão": ["projeto_lei", "Projeto de Lei Substitutivo de Comissão"],
  "Projeto de Decreto Legislativo": ["projeto_decreto", "Projeto de Decreto Legislativo"],
  "Projeto de Resolução": ["projeto_resolucao", "Projeto de Resolução"],
  "Proposta de Emenda a Lei Orgânica": ["emenda_lom", "Proposta de Emenda à Lei Orgânica"],
  "Emenda": ["emenda", "Emenda"],
};

const CATEGORY_RULES: [string, RegExp][] = [
  ["seguranca", /policiamento|seguran[cç]a p[uú]blica|guarda civil|gcm|pol[ií]cia|viol[eê]ncia|sono tranquilo|monitoramento|c[aâ]mera|escudo/],
  ["saude", /sa[uú]de|hospital|ubs|unidade de sa[uú]de|medicamento|m[eé]dic|enfermagem|vacina|escorpi|dengue|fast track|pr[eé]-hospitalar|neoplasia|c[aâ]ncer|autis/],
  ["educacao", /escola|educa[cç][aã]o|emeief|creche|ensino|aluno|professor|c[ií]vico-militar/],
  ["fiscalizacao", /fiscaliza|sabesp|enel|semasa|abastecimento de [aá]gua|energia el[eé]trica|contrato|transpar[eê]ncia|loca[cç][aã]o/],
  ["mobilidade", /[oô]nibus|linha |tr[aâ]nsito|sem[aá]foro|redutor de velocidade|sinaliza[cç][aã]o|faixa de pedestre|patinete|estacionamento|m[aã]o [uú]nica|passarela|viaduto|pedestre/],
  ["zeladoria", /tapa-buraco|tapa buraco|poda|[aá]rvore|limpeza|capina|bueiro|desobstru|lixo|lixeira|res[ií]duo|desratiza|ilumina[cç][aã]o|recapeamento|pavimento|nivelamento|cal[cç]ada|pra[cç]a|rua nova|revitaliza|destoca|galhos|entulho/],
  ["infraestrutura", /obra|drenagem|enchente|alagamento|ac[uú]mulo de [aá]gua|infraestrutura|asfalt|plano diretor|urban/],
  ["assistencia_social", /assist[eê]ncia social|vulnerab|idoso|pessoa com defici[eê]ncia|pcd|inclus[aã]o|mulher|crian[cç]a|fam[ií]lia|fome|morador de rua|situa[cç][aã]o de rua/],
  ["desenvolvimento_economico", /emprego|econ[oô]m|com[eé]rcio|empreend|trabalho|servidor|carreira|tribut|imposto|or[cç]amento/],
  ["tecnologia", /tecnolog|inova[cç][aã]o|digital|intelig[eê]ncia|smart|aplicativo|internet|wi-?fi/],
  ["homenagens", /voto de pesar|falecimento|aplauso|congratula|sess[aã]o solene|homenag|t[ií]tulo de cidad|medalha/],
  ["processo_legislativo", /ordem do dia|projeto de lei|veto|decreto legislativo|resolu[cç][aã]o|emenda/],
];

const ALIASES: Record<string, string> = {
  "vila valparaiso": "Vila Valparaíso", "vila camilopolis": "Vila Camilópolis", "vila humaita": "Vila Humaitá",
  "vila eldizia": "Vila Eldízia", "vila cecilia maria": "Vila Cecília Maria", "jardim paraiso": "Jardim Paraíso",
  bangu: "Bangú", jacatuba: "Parque Jaçatuba", "parque erasmo": "Parque Erasmo Assunção", "vila santa maria": "Santa Maria",
  marajoara: "Parque Marajoara", "jardim cambui": "Jardim Cambuí", "jardim alvorada / vila palmares": "Jardim Alvorada",
  "jardim santo antonio de padua": "Jardim Santo Antônio",
};
const NOT_BAIRRO = new Set(["sp", "santo andré", "santo andré sp", "santo andre"]);

const clean = (s?: string) => (s ?? "").replace(/\u0096/g, "–").replace(/\s+/g, " ").trim();
const stripAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const slugify = (s: string) => stripAccents(s.toLowerCase()).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const titleCase = (s: string) =>
  s.toLowerCase().replace(/(^|[\s'(/-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
    .replace(/ Da /g, " da ").replace(/ De /g, " de ").replace(/ Do /g, " do ").replace(/ Dos /g, " dos ").replace(/ Das /g, " das ");
const trimChars = (s: string, chars: string) => {
  let a = 0, b = s.length;
  while (a < b && chars.includes(s[a])) a++;
  while (b > a && chars.includes(s[b - 1])) b--;
  return s.slice(a, b);
};

export function classify(ementa: string, tipo: string) {
  if (tipo.startsWith("Requerimento de Inclusão")) return "processo_legislativo";
  const low = `${tipo} ${ementa}`.toLowerCase();
  return CATEGORY_RULES.find(([, rx]) => rx.test(low))?.[0] ?? "outros";
}

export function extractBairro(ementa: string): string | null {
  const e = trimChars(ementa.replace(/,?\s*conforme inciso.*$/i, "").trim(), ".");
  let m = e.match(/[–-]\s*([^–-]{3,60})$/);
  if (!m) m = e.match(/\bno bairro\s+([^,.;]{3,50})/i);
  if (!m) return null;
  let b = trimChars(clean(m[1]), " .\"”");
  b = b.replace(/\s+no\s+“?programa rua nova”?.*$/i, "").replace(/\s*\(.*$/, "").replace(/,.*$/, "").replace(/^.*localizada no bairro\s+/i, "");
  b = trimChars(b.replace(/^bairro\s+/i, ""), " .");
  if (/^(rua|avenida|travessa|alameda|unidade|lom$|buraco|cdhu$)/i.test(b)) return null;
  if (b.length < 3 || b.length > 45 || /\d/.test(b) || NOT_BAIRRO.has(b.toLowerCase())) return null;
  if (/\b(sp|s\.p\.)$/.test(b.toLowerCase()) && b.toLowerCase().includes("santo andré")) return null;
  if (b === b.toUpperCase() || b === b.toLowerCase()) b = titleCase(b);
  return ALIASES[stripAccents(b.toLowerCase())] ?? b;
}

export interface ParsedRecord {
  id: number; kind: string; type: string; typeOfficial: string; number: number | null; year: number; process: string;
  protocol: string | null; date: string; summary: string; authors: string[]; authorship: "individual" | "coletiva";
  situation: string; phase: string | null; sector: string | null; category: string; neighborhood: string | null;
  neighborhoodSlug: string | null; sourceUrl: string; verifiedAt: string;
}

/** Decodifica bytes (cp1252 ou UTF-8) e devolve os registros normalizados. */
export function parseSplCsv(bytes: ArrayBuffer | Uint8Array, verifiedAt = new Date().toISOString().slice(0, 10)): ParsedRecord[] {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(u8); } catch { text = new TextDecoder("windows-1252").decode(u8); }
  text = text.replace(/^\uFEFF/, "");
  const lines = text.split(/\r\n|\n|\r/);
  const header = lines[0];
  const start = /^\d+,\d+,\d{4},/;
  const fixed: string[] = [];
  let cur: string | null = null;
  for (const ln of lines.slice(1)) {
    if (start.test(ln)) { if (cur !== null) fixed.push(cur); cur = ln; }
    else if (cur !== null) cur += " " + ln;
  }
  if (cur !== null) fixed.push(cur);
  const cols = (Papa.parse<string[]>(header).data[0] ?? []).map((c) => c.trim());
  if (!cols.includes("Ementa") || !cols.includes("Tipo")) throw new Error("Cabeçalho não reconhecido: use o CSV exportado pela consulta de produção do SPL Online.");
  cols[2] = "AnoProcesso"; cols[5] = "AnoProposicao";
  const rows = Papa.parse<string[]>(fixed.join("\n"), { skipEmptyLines: true }).data;
  const out: ParsedRecord[] = [];
  for (let row of rows) {
    if (row.length !== cols.length) row = [...row.slice(0, 6), row.slice(6, -7).join(","), ...row.slice(-7)];
    const r = Object.fromEntries(cols.map((c, i) => [c, row[i] ?? ""]));
    const tipoRaw = clean(r["Tipo"]);
    const [kind, label] = TYPE_MAP[tipoRaw] ?? ["outro", tipoRaw];
    const ementa = clean(r["Ementa"]);
    const authors = r["Autor"].split(",").map(clean).filter(Boolean);
    const [d, m, y] = clean(r["Data"]).split("/");
    const bairro = kind === "indicacao" || kind === "requerimento" ? extractBairro(ementa) : null;
    out.push({
      id: Number(r["ID"]), kind, type: label, typeOfficial: tipoRaw,
      number: /^\d+$/.test(r["Nº"]) ? Number(r["Nº"]) : null, year: Number(r["AnoProposicao"]),
      process: `${clean(r["Processo"])}/${clean(r["AnoProcesso"])}`, protocol: clean(r["Protocolo"]) || null,
      date: `${y}-${m}-${d}`, summary: ementa, authors, authorship: authors.length === 1 && authors[0] === MAJOR ? "individual" : "coletiva",
      situation: clean(r["Situação"]), phase: clean(r["Fase"]) || null, sector: clean(r["Setor"]) || null,
      category: classify(ementa, tipoRaw), neighborhood: bairro, neighborhoodSlug: bairro ? slugify(bairro) : null,
      sourceUrl: SOURCE_BASE + clean(r["ID"]), verifiedAt,
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

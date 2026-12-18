export type RecordKind =
  | "indicacao"
  | "requerimento"
  | "requerimento_inclusao"
  | "projeto_lei"
  | "projeto_decreto"
  | "projeto_resolucao"
  | "emenda_lom"
  | "emenda"
  | "mocao"
  | "voto"
  | "outro";

export type Stage =
  | "lei"
  | "decreto_legislativo"
  | "vetado"
  | "aprovado_1"
  | "rejeitado"
  | "retirado"
  | "arquivado"
  | "tramitando"
  | "aguardando_resposta"
  | "resposta_recebida";

export interface LegislativeRecord {
  id: number;
  kind: RecordKind;
  type: string;
  typeOfficial: string;
  number: number | null;
  year: number;
  process: string;
  protocol: string | null;
  date: string; // ISO yyyy-mm-dd (data de protocolo)
  summary: string;
  authors: string[];
  authorship: "individual" | "coletiva";
  situation: string; // nomenclatura oficial (Tramitando / Arquivado)
  phase: string | null; // fase oficial atual
  sector: string | null;
  category: string;
  neighborhood: string | null;
  neighborhoodSlug: string | null;
  sourceUrl: string;
  verifiedAt: string;
  // enriquecidos
  stage: Stage;
  stageNote: string | null;
  law: string | null;
  lawDate: string | null;
  preMandate: boolean;
}

export interface Neighborhood {
  name: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  geoSource: string;
}

export type ProjectStatus =
  | "proposta_apresentada"
  | "em_analise"
  | "em_tramitacao"
  | "aprovado"
  | "vetado"
  | "sancionado"
  | "promulgado"
  | "em_implementacao"
  | "concluido"
  | "retirado"
  | "arquivado";

export interface SourceLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  statusNote: string;
  image?: { src: string; alt: string };
  summary: string;
  context: string;
  problem: string;
  objective: string;
  proposal: string;
  role: string; // papel do vereador vs. Executivo/outros órgãos
  results: string; // resultados comprovados ou "Informação não localizada na fonte oficial"
  organs: string[];
  recordIds: number[];
  timeline: { date: string; label: string; source?: string }[];
  documents: SourceLink[];
  newsSlugs: string[];
  featured: boolean;
}

export type NewsKind = "mandato" | "imprensa" | "comunicado";

export interface NewsItem {
  slug: string;
  kind: NewsKind;
  title: string;
  outlet: string;
  date: string;
  category: string;
  summary: string; // resumo próprio, objetivo
  url: string; // link original
  relatedRecordIds?: number[];
  relatedProjects?: string[];
}

export interface PublicEvent {
  id: string;
  title: string;
  type: "sessao" | "audiencia" | "evento" | "visita" | "reuniao";
  start: string; // data ISO (yyyy-mm-dd); horário só quando publicado na fonte
  time?: string;
  end?: string;
  location: string;
  description?: string;
  sourceUrl?: string;
}

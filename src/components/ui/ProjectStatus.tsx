import type { ProjectStatus } from "@/lib/types";
import { Badge, type Tone } from "./Badge";

export const PROJECT_STATUS: Record<ProjectStatus, { label: string; tone: Tone }> = {
  proposta_apresentada: { label: "Proposta apresentada", tone: "azul" },
  em_analise: { label: "Em análise", tone: "azul" },
  em_tramitacao: { label: "Em tramitação", tone: "azul" },
  aprovado: { label: "Aprovado", tone: "verde" },
  vetado: { label: "Aprovado e vetado", tone: "amarelo" },
  sancionado: { label: "Sancionado", tone: "verde" },
  promulgado: { label: "Lei promulgada", tone: "verde" },
  em_implementacao: { label: "Em implementação", tone: "verde" },
  concluido: { label: "Concluído", tone: "verde" },
  retirado: { label: "Retirado pelo autor", tone: "cinza" },
  arquivado: { label: "Arquivado", tone: "cinza" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const s = PROJECT_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

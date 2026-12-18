import { STAGE_LABELS, STAGE_TONE } from "@/lib/legislative";
import type { Stage } from "@/lib/types";

const TONES = {
  verde: "bg-verde-100 text-verde-700 ring-verde/25",
  azul: "bg-azul-100 text-azul ring-azul/20",
  amarelo: "bg-amarelo-100 text-[#7a5b00] ring-amarelo/50",
  cinza: "bg-gelo text-cinza ring-linha",
  vermelho: "bg-[#fdecea] text-alerta ring-alerta/20",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({ tone = "azul", children, className = "" }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold ring-1 ring-inset ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function StageBadge({ stage }: { stage: Stage }) {
  const tone = STAGE_TONE[stage];
  return (
    <Badge tone={tone}>
      <span className={`size-1.5 rounded-full ${tone === "verde" ? "bg-verde" : tone === "amarelo" ? "bg-amarelo" : tone === "vermelho" ? "bg-alerta" : tone === "cinza" ? "bg-cinza" : "bg-azul"}`} aria-hidden="true" />
      {STAGE_LABELS[stage]}
    </Badge>
  );
}

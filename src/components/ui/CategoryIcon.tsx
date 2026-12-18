import { Briefcase, Building2, Bus, Cpu, Eye, GraduationCap, HandHeart, HeartPulse, Landmark, Award, Shield, Trees, FileText } from "lucide-react";

const MAP = {
  seguranca: Shield,
  saude: HeartPulse,
  educacao: GraduationCap,
  fiscalizacao: Eye,
  mobilidade: Bus,
  zeladoria: Trees,
  infraestrutura: Building2,
  assistencia_social: HandHeart,
  desenvolvimento_economico: Briefcase,
  tecnologia: Cpu,
  homenagens: Award,
  processo_legislativo: Landmark,
  outros: FileText,
} as const;

export function CategoryIcon({ k, className = "size-5" }: { k: string; className?: string }) {
  const I = MAP[k as keyof typeof MAP] ?? FileText;
  return <I className={className} aria-hidden="true" />;
}

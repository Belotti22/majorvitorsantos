import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { formatDate } from "@/lib/legislative";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { NAV } from "./nav";

export function Footer() {
  return (
    <footer className="mt-auto bg-azul-900 text-white">
      {/* assinatura: faixa ondulada amarela sobre verde */}
      <div className="relative h-5 bg-verde" aria-hidden="true">
        <svg viewBox="0 0 1200 20" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M0 12 C 150 2, 300 20, 450 10 S 750 2, 900 11 S 1100 18, 1200 8 L1200 20 L0 20 Z" fill="#F2C230" opacity="0.95" />
        </svg>
      </div>
      <div className="malha">
        <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Image src="/img/logo-oficial.png" alt="Vereador Major Vitor Santos" width={600} height={252} className="h-14 w-auto" />
            <p className="mt-5 max-w-xs text-[0.88rem] leading-relaxed text-white/70">
              Portal institucional do mandato na Câmara Municipal de Santo André. Informações com fonte oficial e data de verificação.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Redes sociais oficiais">
              {SITE.social.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} (abre em nova aba)`} className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-amarelo hover:text-azul">
                    <SocialIcon name={s.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-amarelo">Navegação</p>
            <ul className="space-y-2.5 text-[0.9rem]">
              {NAV.map((n) => (
                <li key={n.href}><Link className="text-white/80 hover:text-white hover:underline" href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-amarelo">Institucional</p>
            <ul className="space-y-2.5 text-[0.9rem]">
              <li><Link className="text-white/80 hover:text-white hover:underline" href="/transparencia#metodologia">Metodologia e fontes</Link></li>
              <li><Link className="text-white/80 hover:text-white hover:underline" href="/privacidade">Política de privacidade</Link></li>
              <li><Link className="text-white/80 hover:text-white hover:underline" href="/acessibilidade">Acessibilidade</Link></li>
              <li><a className="text-white/80 hover:text-white hover:underline" href={SITE.links.camara} target="_blank" rel="noopener noreferrer">Câmara Municipal de Santo André ↗</a></li>
              <li><a className="text-white/80 hover:text-white hover:underline" href={SITE.links.spl} target="_blank" rel="noopener noreferrer">Processo legislativo (SPL) ↗</a></li>
              <li><Link className="text-white/80 hover:text-white hover:underline" href="/admin">Área da equipe</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-amarelo">Gabinete</p>
            <address className="space-y-2.5 text-[0.9rem] not-italic text-white/80">
              <p>{SITE.contact.address}</p>
              <p><a href={SITE.contact.phoneHref} className="hover:text-white hover:underline">{SITE.contact.phone}</a></p>
              <p><Link href="/contato" className="font-semibold text-amarelo hover:underline">Fale com o gabinete →</Link></p>
            </address>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-site flex flex-col gap-2 py-5 text-[0.76rem] text-white/55 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Gabinete do Vereador Major Vitor Santos · Santo André · SP</p>
            <p>Dados legislativos verificados em {formatDate(SITE.updatedAt)} · Fonte: Câmara Municipal de Santo André</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

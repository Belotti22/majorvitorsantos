import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, MapPin, Phone } from "lucide-react";
import { BIO_TIMELINE, SITE } from "@/lib/content";
import { CATEGORY_LABELS, DATA_SOURCE_URL, formatDate } from "@/lib/legislative";
import { getEvents, getNews, getProjects, getRecords } from "@/lib/repo";
import { byCategory, byNeighborhood, computeIndicators } from "@/lib/stats";
import { ButtonLink } from "@/components/ui/Button";
import { NewsCard, ProjectCard, RecordCard } from "@/components/ui/Cards";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { CountUp, Reveal } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/Section";

export const revalidate = 3600;

const AREAS = ["seguranca", "zeladoria", "mobilidade", "educacao", "saude", "infraestrutura", "fiscalizacao", "assistencia_social", "desenvolvimento_economico", "tecnologia"];

export default async function Home() {
  const [records, projects, news, events] = await Promise.all([getRecords(), getProjects(), getNews(), getEvents()]);
  const mandate = records.filter((r) => !r.preMandate);
  const indicators = computeIndicators(mandate);
  const cats = byCategory(mandate);
  const latest = mandate.filter((r) => r.kind !== "requerimento_inclusao").slice(0, 6);
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const bairros = byNeighborhood(mandate).slice(0, 8);
  const maxB = bairros[0]?.total ?? 1;
  const groups = (["mandato", "imprensa", "comunicado"] as const).map((k) => news.find((n) => n.kind === k)).filter(Boolean);
  const nextEvent = events[0];

  return (
    <>
      {/* HERO */}
      <section className="malha relative overflow-hidden bg-azul text-white">
        <div className="container-site relative grid items-end gap-8 pt-10 md:grid-cols-[1.15fr_0.85fr] md:pt-16">
          <div className="pb-24 md:pb-36">
            <div>
              <p className="eyebrow flex items-center gap-2 text-amarelo">
                <span className="inline-block h-[3px] w-8 bg-amarelo" aria-hidden="true" />
                Vereador de Santo André · 2025–2028
              </p>
              <h1 className="display mt-5 text-[3.4rem] sm:text-[4.6rem] lg:text-[6rem]">
                Major <span className="text-amarelo">Vitor</span>
                <br /> Santos
              </h1>
              <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-white/80 md:text-[1.12rem]">
                Vereador na 19ª Legislatura da Câmara Municipal de Santo André, com atuação em segurança pública, educação e nas demandas dos bairros. Aqui você acompanha, com fonte oficial, o que o mandato apresentou e em que situação está cada proposta.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/atividade-legislativa">Consulte a atuação legislativa <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
                <ButtonLink href="/mandato-em-numeros" variant="secondary"><BarChart3 className="size-4" aria-hidden="true" /> Mandato em números</ButtonLink>
              </div>
            </div>
          </div>
          <div className="relative -mb-px flex justify-center md:justify-end">
            <div className="absolute bottom-0 left-1/2 h-[78%] w-[78%] -translate-x-1/2 rounded-t-full bg-azul-600/60 blur-2xl" aria-hidden="true" />
            <Image
              src="/img/major-terno-serio.webp"
              alt="Fotografia oficial do vereador Major Vitor Santos, de terno azul e braços cruzados"
              width={1100}
              height={2191}
              loading="eager"
              sizes="(min-width: 768px) 38vw, 80vw"
              className="relative z-10 h-[420px] w-auto object-contain object-bottom drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)] md:h-[600px]"
            />
          </div>
        </div>
        <div className="relative z-20 h-2 bg-amarelo" aria-hidden="true" />
      </section>

      {/* MANDATO EM NÚMEROS */}
      <section aria-labelledby="numeros" className="bg-gelo">
        <div className="container-site py-16 md:py-20">
          <SectionHeading
            id="numeros"
            eyebrow="Mandato em números"
            title="Produção legislativa desde 1º de janeiro de 2025"
            description={<>Contagem automática dos registros oficiais da Câmara Municipal de Santo André, verificados em {formatDate(SITE.updatedAt)}. Os números representam os registros cadastrados até essa data.</>}
            action={<ButtonLink href="/mandato-em-numeros" variant="outline">Ver painel completo <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
          />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {indicators.map((i, idx) => (
              <Reveal key={i.key} delay={idx * 0.05}>
                <Link href={i.href} className="card card-link group block h-full p-5">
                  <CountUp value={i.value} className="display block text-[2.6rem] text-azul md:text-[3rem]" />
                  <span className="mt-1 block text-[0.86rem] font-bold leading-snug text-grafite">{i.label}</span>
                  <span className="mt-2 block text-[0.74rem] leading-snug text-cinza">{i.hint}</span>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-[0.78rem] text-cinza">
            Fonte: <a href={DATA_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-azul underline underline-offset-2">SPL Online — Câmara Municipal de Santo André</a>. Recursos destinados ou emendas impositivas: não há registros comprovados cadastrados até o momento.{" "}
            <Link href="/transparencia#metodologia" className="font-semibold text-azul underline underline-offset-2">Metodologia</Link>
          </p>
        </div>
      </section>

      {/* ÁREAS */}
      <section aria-labelledby="areas">
        <div className="container-site py-16 md:py-20">
          <SectionHeading id="areas" eyebrow="Áreas de atuação" title="Onde o mandato concentra o trabalho" description="Cada proposição recebe um tema por regras públicas aplicadas à ementa oficial. Clique para ver os registros." />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {AREAS.map((k) => {
              const c = cats.find((x) => x.key === k);
              return (
                <li key={k}>
                  <Link href={`/atividade-legislativa?tema=${k}`} className="card card-link flex h-full items-center gap-4 p-4 lg:flex-col lg:items-start">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-azul text-amarelo"><CategoryIcon k={k} /></span>
                    <span>
                      <span className="block text-[0.95rem] font-extrabold text-azul">{CATEGORY_LABELS[k]}</span>
                      <span className="text-[0.8rem] text-cinza">{c?.value ?? 0} registros</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* INICIATIVAS */}
      <section aria-labelledby="iniciativas" className="bg-gelo">
        <div className="container-site py-16 md:py-20">
          <SectionHeading
            id="iniciativas"
            eyebrow="Iniciativas em destaque"
            title="Propostas, leis e o que ainda depende de outras etapas"
            description="Cada iniciativa mostra a situação real: proposta, aprovação, veto, lei ou execução, que cabe ao Executivo."
            action={<ButtonLink href="/projetos" variant="outline">Todas as iniciativas <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}><ProjectCard p={p} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ÚLTIMAS ATIVIDADES */}
      <section aria-labelledby="ultimas">
        <div className="container-site py-16 md:py-20">
          <SectionHeading
            id="ultimas"
            eyebrow="Últimas atividades legislativas"
            title="Protocolos mais recentes na Câmara"
            action={<ButtonLink href="/atividade-legislativa" variant="outline">Central legislativa <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((r) => <RecordCard key={r.id} r={r} compact />)}
          </div>
        </div>
      </section>

      {/* NOTÍCIAS */}
      <section aria-labelledby="noticias" className="bg-gelo">
        <div className="container-site py-16 md:py-20">
          <SectionHeading
            id="noticias"
            eyebrow="Notícias"
            title="Mandato, imprensa e atualizações oficiais"
            action={<ButtonLink href="/noticias" variant="outline">Central de notícias <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {groups.map((n) => <NewsCard key={n!.slug} n={n!} />)}
          </div>
        </div>
      </section>

      {/* BAIRROS + LINHA DO TEMPO */}
      <section aria-labelledby="bairros">
        <div className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-2">
          <div>
            <SectionHeading id="bairros" eyebrow="Nos bairros" title="Bairros mais citados nos pedidos do mandato" description="Contagem de indicações e requerimentos cuja ementa cita o bairro. Pedido protocolado não significa serviço executado." />
            <ol className="space-y-3">
              {bairros.map((b) => (
                <li key={b.slug}>
                  <Link href={`/bairros?bairro=${b.slug}`} className="group block">
                    <span className="flex items-baseline justify-between text-[0.9rem]">
                      <span className="font-bold text-azul group-hover:underline">{b.name}</span>
                      <span className="tabular-nums text-cinza">{b.total}</span>
                    </span>
                    <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gelo">
                      <span className="block h-full rounded-full bg-verde" style={{ width: `${(b.total / maxB) * 100}%` }} />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <ButtonLink href="/bairros" variant="solid" className="mt-8"><MapPin className="size-4" aria-hidden="true" /> Abrir mapa de atuação</ButtonLink>
          </div>
          <div>
            <SectionHeading eyebrow="Linha do tempo" title="Marcos documentados" />
            <ol className="relative border-l-2 border-linha pl-6">
              {BIO_TIMELINE.slice(1).map((t) => (
                <li key={t.title} className="relative mb-7 last:mb-0">
                  <span className="absolute -left-[33px] top-1 size-4 rounded-sm bg-amarelo ring-4 ring-white" aria-hidden="true" />
                  <p className="eyebrow text-verde-700">{t.date}</p>
                  <p className="mt-1 font-extrabold text-azul">{t.title}</p>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-grafite/80">{t.text} <a href={t.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-azul underline underline-offset-2">Fonte</a></p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ATENDIMENTO */}
      <section aria-labelledby="atendimento" className="malha bg-azul text-white">
        <div className="container-site grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <SectionHeading invert id="atendimento" eyebrow="Atendimento ao cidadão" title="Fale com o gabinete" description="Envie sugestões, demandas do seu bairro ou pedidos de informação. Agenda pública e transparência ficam a um clique." />
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/contato">Enviar mensagem <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/agenda" variant="secondary">Agenda pública</ButtonLink>
              <ButtonLink href="/transparencia" variant="secondary">Transparência</ButtonLink>
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <p className="eyebrow text-amarelo">Gabinete 21 · Câmara Municipal</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-white/85">{SITE.contact.address}</p>
            <a href={SITE.contact.phoneHref} className="mt-4 inline-flex items-center gap-2 text-[1.1rem] font-extrabold hover:text-amarelo"><Phone className="size-5" aria-hidden="true" /> {SITE.contact.phone}</a>
            {nextEvent && (
              <p className="mt-5 border-t border-white/10 pt-4 text-[0.85rem] text-white/70">
                Último compromisso público registrado: <span className="font-semibold text-white">{nextEvent.title}</span> ({formatDate(nextEvent.start)}).
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

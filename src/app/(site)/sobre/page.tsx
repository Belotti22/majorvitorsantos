import type { Metadata } from "next";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { BIO, BIO_TIMELINE, SITE } from "@/lib/content";
import { PageHero } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Conheça o Major",
  description: "Biografia, formação e atuação do vereador Major Vitor Santos, com informações da ficha oficial da Câmara Municipal de Santo André.",
  alternates: { canonical: "/sobre" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Conheça o Major" }]} eyebrow="Biografia" title="Conheça o Major Vitor Santos" description={BIO.intro} />
      <div className="container-site grid gap-12 py-14 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <section aria-labelledby="formacao">
            <h2 id="formacao" className="mb-4 text-[1.6rem] font-extrabold text-azul">Formação</h2>
            <ul className="space-y-2.5">{BIO.academic.map((a) => <li key={a} className="marcador text-[0.98rem] text-grafite">{a}</li>)}</ul>
          </section>
          <section aria-labelledby="trajetoria">
            <h2 id="trajetoria" className="mb-4 text-[1.6rem] font-extrabold text-azul">Trajetória</h2>
            <ul className="space-y-2.5">{BIO.career.map((a) => <li key={a} className="marcador text-[0.98rem] text-grafite">{a}</li>)}</ul>
          </section>
          <section aria-labelledby="mandato">
            <h2 id="mandato" className="mb-4 text-[1.6rem] font-extrabold text-azul">Mandato</h2>
            <ul className="space-y-2.5">{BIO.mandate.map((a) => <li key={a} className="marcador text-[0.98rem] text-grafite">{a}</li>)}</ul>
            <h3 className="mb-3 mt-8 text-[1.1rem] font-extrabold text-azul">Bandeiras do mandato</h3>
            <ul className="flex flex-wrap gap-2">{BIO.focus.map((f) => <li key={f} className="rounded-full bg-verde-700 px-4 py-2 text-[0.85rem] font-semibold text-white">{f}</li>)}</ul>
          </section>
          <section aria-labelledby="linha">
            <h2 id="linha" className="mb-6 text-[1.6rem] font-extrabold text-azul">Linha do tempo</h2>
            <ol className="relative space-y-7 border-l-2 border-linha pl-7">
              {BIO_TIMELINE.map((t) => (
                <li key={t.title} className="relative">
                  <span className="absolute -left-[36px] top-1 size-4 bg-amarelo ring-4 ring-white" aria-hidden="true" />
                  <p className="display text-[1.15rem] text-verde-700">{t.date}</p>
                  <h3 className="text-[1.02rem] font-extrabold text-azul">{t.title}</h3>
                  <p className="mt-1 text-[0.94rem] leading-relaxed text-grafite/90">{t.text}</p>
                  <a href={t.source} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[0.78rem] text-azul hover:underline">Fonte oficial <ExternalLink className="size-3" aria-hidden="true" /></a>
                </li>
              ))}
            </ol>
          </section>
          <section className="rounded-2xl bg-gelo p-6 text-[0.88rem] leading-relaxed text-cinza" aria-labelledby="nf">
            <h2 id="nf" className="mb-2 font-extrabold text-grafite">Informações ainda não confirmadas</h2>
            <ul className="space-y-1.5">{BIO.notFound.map((n) => <li key={n}>{n}</li>)}</ul>
          </section>
        </div>
        <aside className="space-y-6">
          <div className="malha relative overflow-hidden rounded-2xl bg-azul">
            <Image src="/img/major-terno-bracos-cruzados.webp" alt="Retrato do vereador Major Vitor Santos de terno, com os braços cruzados" width={1600} height={2400} sizes="(min-width: 1024px) 380px, 100vw" className="relative z-10 mx-auto h-[460px] w-auto object-contain object-bottom" />
            <div className="h-2 bg-amarelo" aria-hidden="true" />
          </div>
          <div className="card p-6">
            <h2 className="mb-3 text-[1rem] font-extrabold text-azul">Fonte das informações</h2>
            <p className="text-[0.85rem] leading-relaxed text-cinza">Dados biográficos extraídos da ficha oficial do parlamentar, publicada pela Câmara Municipal de Santo André.</p>
            <ButtonLink href={BIO.source.url} external variant="outline" className="mt-4 w-full"><ExternalLink className="size-4" aria-hidden="true" /> Ficha na Câmara</ButtonLink>
          </div>
          <div className="card p-6">
            <h2 className="mb-3 text-[1rem] font-extrabold text-azul">Gabinete</h2>
            <p className="text-[0.88rem] leading-relaxed text-grafite">{SITE.contact.address}</p>
            <p className="mt-2 text-[0.88rem]"><a className="font-semibold text-azul hover:underline" href={SITE.contact.phoneHref}>{SITE.contact.phone}</a></p>
          </div>
        </aside>
      </div>
    </>
  );
}

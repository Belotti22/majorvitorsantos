import type { Metadata } from "next";
import { MapPin, Phone, Smartphone } from "lucide-react";
import { SITE } from "@/lib/content";
import { NOT_FOUND } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";
import { ContactForm } from "@/components/forms/ContactForm";
import { SocialIcon } from "@/components/ui/SocialIcon";

export const metadata: Metadata = {
  title: "Fale com o gabinete",
  description: "Canais oficiais de contato do gabinete do vereador Major Vitor Santos na Câmara Municipal de Santo André.",
  alternates: { canonical: "/contato" },
};

export default async function ContactPage({ searchParams }: PageProps<"/contato">) {
  const sp = await searchParams;
  const pilot = process.env.CONTACT_COLLECTION_ENABLED !== "true";
  const c = SITE.contact;
  return (
    <>
      <PageHero crumbs={[{ label: "Contato" }]} eyebrow="Atendimento" title="Fale com o gabinete" description="Envie sua demanda, sugestão ou pedido de informação. Para urgências, procure os serviços públicos competentes (190, 193, 153)." />
      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <ContactForm pilot={pilot} defaultSubject={typeof sp.assunto === "string" ? sp.assunto : undefined} />
        <aside className="space-y-6">
          <div className="card space-y-5 p-6">
            <h2 className="text-[1.1rem] font-extrabold text-azul">Canais oficiais</h2>
            <div className="flex gap-3"><Phone className="mt-0.5 size-5 text-verde-700" aria-hidden="true" /><div><a href={c.phoneHref} className="font-bold text-azul hover:underline">{c.phone}</a><p className="text-[0.75rem] text-cinza">{c.phoneSource}</p></div></div>
            <div className="flex gap-3"><Smartphone className="mt-0.5 size-5 text-verde-700" aria-hidden="true" /><div><a href={c.mobileHref} className="font-bold text-azul hover:underline">{c.mobile}</a><p className="text-[0.75rem] text-cinza">{c.mobileSource}</p></div></div>
            <div className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-verde-700" aria-hidden="true" /><div><p className="text-[0.9rem] text-grafite">{c.address}</p><a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-[0.8rem] font-semibold text-azul hover:underline">Ver no mapa</a></div></div>
            <dl className="space-y-1 border-t border-linha pt-4 text-[0.82rem]">
              <div><dt className="inline font-bold">E-mail: </dt><dd className="inline text-cinza">{c.email ?? NOT_FOUND}</dd></div>
              <div><dt className="inline font-bold">WhatsApp: </dt><dd className="inline text-cinza">{c.whatsapp ?? NOT_FOUND}</dd></div>
              <div><dt className="inline font-bold">Horário: </dt><dd className="inline text-cinza">{c.hours ?? NOT_FOUND}</dd></div>
            </dl>
          </div>
          <div className="card p-6">
            <h2 className="mb-4 text-[1.1rem] font-extrabold text-azul">Redes sociais</h2>
            <ul className="grid grid-cols-2 gap-2">
              {SITE.social.map((s) => (
                <li key={s.name}><a href={s.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-[0.85rem] font-semibold text-azul hover:bg-gelo"><SocialIcon name={s.name} /> {s.name}</a></li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}

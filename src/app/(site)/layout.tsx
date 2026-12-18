import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SITE } from "@/lib/content";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const isPilot = process.env.NEXT_PUBLIC_SITE_MODE !== "production";
  return (
    <>
      {isPilot && (
        <div className="bg-amarelo px-4 py-1.5 text-center text-[0.75rem] font-semibold text-azul">
          Versão piloto em avaliação, não indexada por buscadores. O site oficial continua em majorvitorsantos.com.br.
        </div>
      )}
      <Header />
      <main id="conteudo" className="flex-1">{children}</main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Major Vitor Santos",
            jobTitle: "Vereador",
            worksFor: { "@type": "GovernmentOrganization", name: "Câmara Municipal de Santo André" },
            address: { "@type": "PostalAddress", streetAddress: "Praça IV Centenário, 2, Gabinete 21", addressLocality: "Santo André", addressRegion: "SP", postalCode: "09040-905", addressCountry: "BR" },
            telephone: "+55 11 3429-5858",
            url: SITE.url,
            sameAs: SITE.social.map((s) => s.url),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SITE } from "@/lib/content";
import { DATA_VERIFIED_AT, NOT_FOUND, formatDate, records } from "@/lib/legislative";
import { PageHero } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Transparência",
  description: "Fontes, metodologia, data de atualização e canal de correção das informações do portal do vereador Major Vitor Santos.",
  alternates: { canonical: "/transparencia" },
};

const SOURCES = [
  { label: "SPL Online — produção legislativa do autor", url: SITE.links.producao, use: "Base de todas as proposições, situações e fases." },
  { label: "SPL Online — ficha do parlamentar", url: SITE.links.perfilCamara, use: "Biografia, mandato, comissões e contato do gabinete." },
  { label: "Câmara Municipal de Santo André", url: SITE.links.camara, use: "Informações institucionais e sessões." },
  { label: "Legislação municipal da Câmara", url: SITE.links.legislacao, use: "Consulta ao texto das leis aprovadas." },
  { label: "Site atual do vereador", url: SITE.links.siteAtual, use: "Notícias do mandato (resumidas, com link)." },
  { label: "OpenStreetMap / Nominatim", url: "https://www.openstreetmap.org/", use: "Coordenadas aproximadas dos bairros e mapa base." },
];

export default function TransparencyPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Transparência" }]} eyebrow="Dados abertos e fontes" title="Transparência" description="Tudo o que este portal publica tem fonte identificada. Quando uma informação não está disponível em fonte oficial, isso é dito de forma explícita." />
      <div className="container-site max-w-5xl space-y-14 py-14">
        <section aria-labelledby="fontes">
          <h2 id="fontes" className="mb-5 text-[1.6rem] font-extrabold text-azul">Fontes utilizadas</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {SOURCES.map((s) => (
              <li key={s.url} className="card p-5">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 font-extrabold text-azul hover:underline"><ExternalLink className="mt-1 size-4 shrink-0" aria-hidden="true" />{s.label}</a>
                <p className="mt-1.5 text-[0.88rem] text-cinza">{s.use}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="metodologia" aria-labelledby="met">
          <h2 id="met" className="mb-5 text-[1.6rem] font-extrabold text-azul">Metodologia e atualização</h2>
          <ul className="space-y-3 text-[0.96rem] leading-relaxed text-grafite/90">
            <li className="marcador">Última atualização da base legislativa: <strong>{formatDate(DATA_VERIFIED_AT)}</strong>, com {records.length.toLocaleString("pt-BR")} registros oficiais.</li>
            <li className="marcador">A atualização é feita pela exportação oficial (CSV) do SPL Online e importada no painel administrativo. O sistema da Câmara bloqueia acessos automatizados de servidores, por isso a sincronização automática não é usada: a equipe faz a importação e a revisão antes da publicação.</li>
            <li className="marcador">Os indicadores são calculados automaticamente a partir dos registros. Leis contam apenas quando a tramitação oficial registra sanção ou promulgação.</li>
            <li className="marcador">Quando não há dado oficial, o portal exibe: &quot;{NOT_FOUND}&quot;.</li>
            <li className="marcador">O vereador propõe, fiscaliza e cobra. A execução de obras e serviços é atribuição do Poder Executivo, e o portal não atribui ao mandato ações da Prefeitura.</li>
            <li className="marcador">Conteúdo de campanha eleitoral e manifestações político-partidárias não são publicados neste portal institucional.</li>
          </ul>
          <p className="mt-4 text-[0.9rem]"><Link href="/mandato-em-numeros#metodologia" className="font-bold text-verde-700 hover:underline">Metodologia detalhada dos indicadores →</Link></p>
        </section>

        <section id="correcoes" aria-labelledby="corr" className="rounded-2xl bg-azul p-8 text-white">
          <h2 id="corr" className="text-[1.6rem] font-extrabold">Encontrou um erro?</h2>
          <p className="mt-3 max-w-2xl text-white/80">Se alguma informação estiver incorreta ou desatualizada, informe o gabinete pelo canal de contato indicando a página e a fonte correta. Toda correção é registrada no histórico de alterações do painel administrativo.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/contato?assunto=correcao" className="inline-flex min-h-11 items-center rounded-full bg-amarelo px-5 font-bold text-azul hover:bg-[#ffd44d]">Solicitar correção</Link>
            <a href={SITE.contact.phoneHref} className="inline-flex min-h-11 items-center rounded-full px-5 font-bold text-white ring-1 ring-inset ring-white/40 hover:bg-white/10">{SITE.contact.phone}</a>
          </div>
        </section>

        <section aria-labelledby="dados">
          <h2 id="dados" className="mb-3 text-[1.6rem] font-extrabold text-azul">Dados abertos</h2>
          <p className="text-[0.96rem] text-grafite/90">Baixe todas as proposições em CSV (UTF-8), com link para a fonte oficial de cada registro.</p>
          <a href="/api/dados/proposicoes.csv?periodo=todos" download className="mt-4 inline-flex min-h-11 items-center rounded-full bg-azul px-5 font-bold text-white hover:bg-azul-600">Baixar CSV completo</a>
        </section>
      </div>
    </>
  );
}

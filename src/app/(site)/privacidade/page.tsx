import type { Metadata } from "next";
import { PageHero } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Política de Privacidade", alternates: { canonical: "/privacidade" } };

const S = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className="border-b border-linha py-6"><h2 className="mb-2 text-[1.2rem] font-extrabold text-azul">{t}</h2><div className="space-y-2 text-[0.96rem] leading-relaxed text-grafite/90">{children}</div></section>
);

export default function PrivacyPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Privacidade" }]} eyebrow="LGPD" title="Política de Privacidade" description="Como o portal trata dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)." />
      <div className="container-site max-w-3xl py-10">
        <S t="Controlador">Gabinete do vereador Major Vitor Santos, Câmara Municipal de Santo André, Praça IV Centenário, 2, Gabinete 21, Centro, Santo André — SP.</S>
        <S t="Dados coletados">Somente os dados que você informa no formulário de contato (nome, e-mail, telefone e bairro opcionais, assunto e mensagem) e um código irreversível do endereço IP, usado apenas para prevenir abuso. O portal não usa cookies de rastreamento nem ferramentas de publicidade.</S>
        <S t="Finalidade">Responder à sua mensagem e encaminhar demandas ao órgão competente. Os dados não são usados para propaganda, segmentação política ou fins eleitorais, nem vendidos ou compartilhados com terceiros para essas finalidades.</S>
        <S t="Base legal">Consentimento do titular (art. 7º, I) e execução de atribuições de interesse público (art. 7º, III e art. 23 da LGPD).</S>
        <S t="Armazenamento e segurança">Os dados ficam em banco de dados com acesso restrito à equipe autorizada, controle por perfil e registro de auditoria. Prazo de guarda: até a conclusão do atendimento e, depois, pelo período exigido pelas normas de arquivo público.</S>
        <S t="Seus direitos">Você pode pedir acesso, correção, anonimização ou exclusão dos seus dados e revogar o consentimento a qualquer momento pelos canais da página de contato.</S>
        <S t="Versão de teste">Nesta versão piloto, o formulário de contato não armazena dados.</S>
      </div>
    </>
  );
}

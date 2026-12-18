import type { Metadata } from "next";
import { PageHero } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Acessibilidade", alternates: { canonical: "/acessibilidade" } };

export default function A11yPage() {
  const items = [
    "Navegação completa por teclado, com foco visível em amarelo e link para pular direto ao conteúdo.",
    "Contraste de cores verificado para leitura (padrão WCAG 2.2 nível AA como meta).",
    "Textos alternativos em imagens e gráficos com tabela de dados equivalente.",
    "Estrutura semântica de títulos, listas, tabelas e marcos de navegação para leitores de tela.",
    "Respeito à preferência do sistema por menos animação.",
    "Páginas funcionam em celulares a partir de 360 px de largura e com zoom de até 200%.",
    "Filtros funcionam mesmo sem JavaScript.",
  ];
  return (
    <>
      <PageHero crumbs={[{ label: "Acessibilidade" }]} eyebrow="Inclusão" title="Acessibilidade" description="O portal foi construído para ser usado por todas as pessoas, com qualquer dispositivo." />
      <div className="container-site max-w-3xl py-10">
        <ul className="space-y-3">{items.map((i) => <li key={i} className="marcador text-[0.98rem] text-grafite">{i}</li>)}</ul>
        <p className="mt-8 rounded-xl bg-gelo p-5 text-[0.92rem] text-grafite">Encontrou alguma barreira? Informe o gabinete pela página de contato, indicando a página e o problema.</p>
      </div>
    </>
  );
}

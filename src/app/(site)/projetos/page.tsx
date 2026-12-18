import type { Metadata } from "next";
import { getProjects } from "@/lib/repo";
import { PageHero } from "@/components/ui/Section";
import { ProjectCard } from "@/components/ui/Cards";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Iniciativas e projetos",
  description: "Iniciativas do mandato do vereador Major Vitor Santos com situação real de tramitação, documentos e fontes oficiais.",
  alternates: { canonical: "/projetos" },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);
  return (
    <>
      <PageHero
        crumbs={[{ label: "Iniciativas" }]}
        eyebrow="Projetos e frentes de trabalho"
        title="Iniciativas do mandato"
        description="Cada iniciativa mostra a situação real na Câmara, o papel do vereador e o que depende de outros órgãos. Proposta apresentada não é lei aprovada."
      />
      <div className="container-site py-12">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">{featured.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
        {others.length > 0 && (
          <>
            <h2 className="mb-6 mt-14 text-[1.5rem] font-extrabold text-azul">Frentes de atuação</h2>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">{others.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
          </>
        )}
      </div>
    </>
  );
}

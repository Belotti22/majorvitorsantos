import Link from "next/link";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  invert = false,
  id,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  invert?: boolean;
  id?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={`eyebrow mb-3 flex items-center gap-2 ${invert ? "text-amarelo" : "text-verde-700"}`}>
            <span className="inline-block h-[3px] w-6 bg-amarelo" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className={`text-[1.75rem] leading-tight font-extrabold tracking-tight md:text-[2.25rem] ${invert ? "text-white" : "text-azul"}`}>
          {title}
        </h2>
        {description && <p className={`mt-3 text-[0.98rem] leading-relaxed ${invert ? "text-white/75" : "text-cinza"}`}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  crumbs,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="malha relative overflow-hidden bg-azul text-white">
      <div className="container-site relative py-12 md:py-16">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p className="eyebrow mb-3 text-amarelo">{eyebrow}</p>}
        <h1 className="display max-w-4xl text-[2.5rem] md:text-[3.75rem]">{title}</h1>
        {description && <div className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-white/80">{description}</div>}
        {children}
      </div>
      <div className="fio-amarelo" aria-hidden="true" />
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "Início", href: "/" }, ...items];
  return (
    <nav aria-label="Trilha de navegação" className="mb-6 text-[0.8rem] text-white/70">
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link>
            ) : (
              <span aria-current={i === all.length - 1 ? "page" : undefined} className="text-white">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: c.href })),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </nav>
  );
}

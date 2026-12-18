import Link from "next/link";

const VARIANTS = {
  primary: "bg-amarelo text-azul hover:bg-[#ffd44d] shadow-[0_6px_18px_-8px_rgb(242_194_48/0.8)]",
  secondary: "bg-white/10 text-white ring-1 ring-inset ring-white/35 hover:bg-white/20",
  solid: "bg-azul text-white hover:bg-azul-600",
  outline: "bg-white text-azul ring-1 ring-inset ring-linha hover:ring-azul/40 hover:bg-gelo",
  green: "bg-verde-700 text-white hover:bg-[#125c32]",
} as const;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
  external?: boolean;
}) {
  const cls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.9rem] font-bold transition-colors duration-200 ${VARIANTS[variant]} ${className}`;
  if (external)
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export const buttonClass = (variant: keyof typeof VARIANTS = "primary") =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.9rem] font-bold transition-colors duration-200 disabled:opacity-60 ${VARIANTS[variant]}`;

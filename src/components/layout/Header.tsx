import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { SITE } from "@/lib/content";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="sticky top-0 z-[1000] bg-azul text-white shadow-[0_1px_0_rgb(255_255_255/0.08)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-amarelo focus:px-3 focus:py-2 focus:text-azul">
        Ir para o conteúdo
      </a>
      {/* faixa superior */}
      <div className="hidden border-b border-white/10 lg:block">
        <div className="container-site flex h-9 items-center justify-between text-[0.74rem] text-white/70">
          <p>
            <span className="font-semibold text-white">Vereador de Santo André</span> · Câmara Municipal · 19ª Legislatura (2025–2028)
          </p>
          <ul className="flex items-center gap-3" aria-label="Redes sociais oficiais">
            {SITE.social.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} (abre em nova aba)`} className="block rounded p-1 transition-colors hover:text-amarelo">
                  <SocialIcon name={s.name} className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-[76px]">
        <Link href="/" className="shrink-0" aria-label="Major Vitor Santos — página inicial">
          <Image src="/img/logo-oficial.png" alt="Vereador Major Vitor Santos" width={600} height={252} priority className="h-10 w-auto lg:h-12" />
        </Link>
        <nav aria-label="Menu principal" className="hidden xl:block">
          <NavLinks />
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/busca" className="grid size-11 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white" aria-label="Buscar no portal">
            <Search className="size-5" aria-hidden="true" />
          </Link>
          <Link href="/contato" className="hidden min-h-11 items-center whitespace-nowrap rounded-full bg-amarelo px-4 text-[0.82rem] font-bold text-azul transition-colors hover:bg-[#ffd44d] sm:inline-flex">
            Fale com o gabinete
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

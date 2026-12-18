"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV } from "./nav";
import { SITE } from "@/lib/content";
import { SocialIcon } from "@/components/ui/SocialIcon";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const btn = useRef<HTMLButtonElement>(null);

  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-movel"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-white/10"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
      </button>
      <div
        id="menu-movel"
        hidden={!open}
        className="malha fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-azul-900 lg:top-[112px]"
      >
        <nav aria-label="Menu principal (celular)" className="container-site py-6">
          <ul className="divide-y divide-white/10">
            {[{ href: "/", label: "Início" }, ...NAV, { href: "/contato", label: "Fale com o gabinete" }].map((n) => {
              const active = path === n.href;
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={`flex min-h-14 items-center justify-between text-[1.1rem] font-bold ${active ? "text-amarelo" : "text-white"}`}>
                    {n.label}
                    <span aria-hidden="true" className="text-white/40">›</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-3" aria-label="Redes sociais oficiais">
            {SITE.social.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                  <SocialIcon name={s.name} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

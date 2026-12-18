"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav";

export function NavLinks() {
  const path = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {NAV.map((n) => {
        const active = path === n.href || path.startsWith(n.href + "/");
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`relative whitespace-nowrap rounded-md px-2 py-2 text-[0.82rem] font-semibold transition-colors hover:text-amarelo ${active ? "text-amarelo" : "text-white/90"}`}
            >
              {n.short}
              {active && <span className="absolute inset-x-2 -bottom-[18px] h-[3px] bg-amarelo" aria-hidden="true" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

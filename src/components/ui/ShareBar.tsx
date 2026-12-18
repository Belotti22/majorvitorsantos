"use client";
import { useState } from "react";
import { Check, Link2, Printer, Share2 } from "lucide-react";

export function ShareBar({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => (typeof window !== "undefined" ? new URL(path, window.location.origin).toString() : path);
  const btn = "inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[0.85rem] font-semibold text-azul ring-1 ring-inset ring-linha transition-colors hover:bg-gelo";
  return (
    <div className="flex flex-wrap gap-2 print:hidden" aria-label="Compartilhar">
      <button
        type="button"
        className={btn}
        onClick={async () => {
          const u = url();
          if (navigator.share) {
            try { await navigator.share({ title, url: u }); return; } catch { /* cancelado */ }
          }
          await navigator.clipboard.writeText(u);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }}
      >
        <Share2 className="size-4" aria-hidden="true" /> Compartilhar
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(url());
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }}
      >
        {copied ? <Check className="size-4 text-verde-700" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        {copied ? "Link copiado" : "Copiar link"}
      </button>
      <button type="button" className={btn} onClick={() => window.print()}>
        <Printer className="size-4" aria-hidden="true" /> Imprimir
      </button>
      <span role="status" className="sr-only">{copied ? "Link copiado para a área de transferência" : ""}</span>
    </div>
  );
}

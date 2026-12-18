"use client";
import { useEffect } from "react";

/** Envia o formulário de filtros ao mudar um seletor (o botão "Filtrar" continua disponível sem JS). */
export function AutoSubmit({ formId }: { formId: string }) {
  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const onChange = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "SELECT") {
        const pg = form.querySelector<HTMLInputElement>('input[name="pagina"]');
        if (pg) pg.value = "";
        form.requestSubmit();
      }
    };
    form.addEventListener("change", onChange);
    return () => form.removeEventListener("change", onChange);
  }, [formId]);
  return null;
}

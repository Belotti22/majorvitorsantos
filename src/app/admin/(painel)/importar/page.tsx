import { requireStaff } from "@/lib/admin/session";
import { importSplCsv } from "@/lib/admin/actions";
import { TABLES } from "@/lib/admin/tables";
import { ActionForm, Submit } from "@/components/admin/Forms";
import { SITE } from "@/lib/content";

export const metadata = { title: "Importar e exportar" };

export default async function ImportPage() {
  const { profile } = await requireStaff();
  const can = profile.role === "admin" || profile.role === "revisor";
  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-[1.8rem] font-extrabold text-azul">Importar e exportar</h1>
      <section className="card p-6">
        <h2 className="text-[1.15rem] font-extrabold text-azul">Atualizar proposições pelo CSV oficial</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[0.9rem] text-grafite/90">
          <li>Abra a <a className="font-semibold text-azul underline" href={SITE.links.producao} target="_blank" rel="noopener noreferrer">consulta de produção do vereador no SPL Online</a> no navegador.</li>
          <li>Clique em <strong>DOWNLOAD &gt; CSV</strong> e salve o arquivo.</li>
          <li>Envie o arquivo abaixo. Faça primeiro uma simulação para conferir os números.</li>
        </ol>
        <p className="mt-3 text-[0.8rem] text-cinza">Registros novos entram <strong>em revisão</strong> e só aparecem no portal depois de publicados. Nos existentes, apenas situação, fase e setor oficiais são atualizados; a curadoria (etapa, notas, tema, bairro) é preservada.</p>
        {can ? (
          <ActionForm action={importSplCsv} className="mt-5 space-y-4">
            <input type="file" name="file" accept=".csv,text/csv" required className="block text-[0.9rem]" />
            <label className="flex items-center gap-2 text-[0.9rem] font-semibold"><input type="checkbox" name="dry" defaultChecked className="size-5 accent-[#113B62]" /> Somente simular (não grava)</label>
            <Submit variant="verde">Processar arquivo</Submit>
          </ActionForm>
        ) : <p className="mt-4 rounded-xl bg-gelo p-3 text-[0.85rem] text-cinza">A importação exige perfil de revisor ou administrador.</p>}
      </section>
      <section className="card p-6">
        <h2 className="mb-3 text-[1.15rem] font-extrabold text-azul">Exportar dados (CSV)</h2>
        <ul className="flex flex-wrap gap-2">
          {Object.values(TABLES).map((t) => <li key={t.table}><a href={`/admin/exportar/${t.table}`} className="inline-flex min-h-10 items-center rounded-full bg-gelo px-4 text-[0.85rem] font-semibold text-azul hover:bg-azul-100">{t.label}</a></li>)}
        </ul>
      </section>
    </div>
  );
}

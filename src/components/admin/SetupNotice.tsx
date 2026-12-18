export function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <div className="card p-8">
        <p className="eyebrow text-verde-700">Painel administrativo</p>
        <h1 className="mt-2 text-[1.8rem] font-extrabold text-azul">Banco de dados ainda não conectado</h1>
        <p className="mt-3 leading-relaxed text-grafite/90">
          Nesta versão piloto, o portal funciona com a base oficial verificada e versionada no repositório. Para ativar o login, o fluxo editorial, a importação de CSV e o histórico de auditoria, conecte um projeto Supabase.
        </p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-[0.92rem] text-grafite">
          <li>Crie um projeto no Supabase (plano gratuito) e aplique a migração de <code>supabase/migrations</code> e o <code>supabase/seed.sql</code>.</li>
          <li>Na Vercel, cadastre as variáveis <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e <code>SUPABASE_SERVICE_ROLE_KEY</code>.</li>
          <li>Crie o primeiro administrador conforme o guia <code>docs/ADMIN_GUIDE.md</code>.</li>
        </ol>
        <p className="mt-5 text-[0.82rem] text-cinza">Nenhuma senha ou chave deve ser enviada por mensagem: cadastre-as diretamente nos painéis do Supabase e da Vercel.</p>
      </div>
    </div>
  );
}

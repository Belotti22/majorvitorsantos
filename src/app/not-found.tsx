import Link from "next/link";

export default function NotFound() {
  return (
    <main id="conteudo" className="malha flex min-h-[70vh] items-center bg-azul text-white">
      <div className="container-site py-20">
        <p className="eyebrow text-amarelo">Erro 404</p>
        <h1 className="display mt-3 text-[3rem] md:text-[4.5rem]">Página não encontrada</h1>
        <p className="mt-4 max-w-xl text-white/80">O endereço pode ter mudado ou a página não existe. Use a busca ou volte para o início.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-amarelo px-6 font-bold text-azul">Voltar ao início</Link>
          <Link href="/busca" className="inline-flex min-h-11 items-center rounded-full px-6 font-bold text-white ring-1 ring-inset ring-white/40">Buscar no portal</Link>
        </div>
      </div>
    </main>
  );
}

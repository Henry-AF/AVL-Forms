import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EVENTO, GRUPOS, type Cor } from "@/lib/inscricao";

async function Grupo() {
  const bruto = (await cookies()).get("avl_cor")?.value;
  const [cor, nomeCod] = (bruto ?? "").split("|");
  if (!cor || !(cor in GRUPOS)) redirect("/");
  const g = GRUPOS[cor as Cor];
  const nome = decodeURIComponent(nomeCod ?? "");

  return (
    <>
      <h1 className="mt-10 font-display text-4xl font-extrabold uppercase leading-[1.05] sm:text-5xl">
        Inscrição<br />confirmada{nome ? `, ${nome}` : ""}!
      </h1>

      {/* Cartão preenchido com a cor do grupo, nome sempre escrito. */}
      <section className="painel mt-12 p-4">
        <div style={{ backgroundColor: g.fundo, color: g.texto }} className="rounded-md px-6 py-10 text-center">
          <p className="text-sm font-bold uppercase tracking-widest">Seu grupo</p>
          <p className="mt-2 font-display text-5xl font-extrabold uppercase leading-none sm:text-6xl">{g.nome}</p>
        </div>
      </section>

      <p className="mt-8 text-lg">
        Guarde seu grupo e chegue no dia <strong>19/12 às 17h</strong>. Se esquecer, a organização ajuda você no evento.
      </p>
      <p className="mt-4 text-lg">
        <span className="block font-display text-sm font-semibold uppercase tracking-widest text-ciano">Local</span>
        {EVENTO.local}
      </p>
    </>
  );
}

export default function Confirmacao() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-6 pb-14 pt-8 sm:px-14">
      <p className="font-display text-3xl font-extrabold uppercase text-ciano sm:text-4xl">19 DEZ · 17h</p>
      <Suspense fallback={null}>
        <Grupo />
      </Suspense>
    </main>
  );
}

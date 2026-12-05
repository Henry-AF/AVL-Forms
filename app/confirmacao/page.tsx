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
      <h1 className="mt-10 font-display text-6xl uppercase leading-[0.92] text-amarelo">
        Inscrição<br />confirmada{nome ? `, ${nome}` : ""}!
      </h1>

      {/* Cartão preenchido com a cor do grupo; creme só ao redor. */}
      <section className="mt-12 bg-creme p-4">
        <div style={{ backgroundColor: g.fundo, color: g.texto }} className="px-6 py-10 text-center">
          <p className="font-sinal text-sm font-extrabold uppercase tracking-widest">Seu grupo</p>
          <p className="mt-2 font-display text-7xl uppercase leading-none sm:text-8xl">{g.nome}</p>
        </div>
      </section>

      <p className="mt-8 text-lg">
        Guarde seu grupo e chegue no dia <strong>19/12 às 17h</strong>. Se esquecer, a organização ajuda você no evento.
      </p>
      <p className="mt-4 text-lg">
        <span className="block font-display text-2xl uppercase tracking-wide text-amarelo">Local</span>
        {EVENTO.local}
      </p>
    </>
  );
}

export default function Confirmacao() {
  return (
    <main className="sobre-azul mx-auto flex min-h-dvh max-w-xl flex-col px-6 pb-14 pt-8 text-creme sm:px-14">
      <p className="font-display text-5xl uppercase leading-[0.92] text-amarelo">19 DEZ · 17h</p>
      <Suspense fallback={null}>
        <Grupo />
      </Suspense>
    </main>
  );
}

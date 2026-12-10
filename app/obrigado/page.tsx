import Link from "next/link";
import { EVENTO } from "@/lib/inscricao";

export const metadata = { title: "Obrigado — AVL Avalanche" };

export default function Obrigado() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-6 pb-14 pt-8 sm:px-14">
      <p className="font-display text-3xl font-extrabold uppercase text-ciano sm:text-4xl">
        {EVENTO.dia} · {EVENTO.hora}
      </p>

      <h1 className="mt-10 font-display text-4xl font-extrabold uppercase leading-[1.05] sm:text-5xl">
        Obrigado!
        <span className="mt-2 block text-2xl font-semibold text-magenta sm:text-3xl">Sua inscrição foi feita.</span>
      </h1>

      <section className="painel mt-10 p-6 text-lg">
        <p>
          Nos vemos no <strong>{EVENTO.nome}</strong>, dia <strong>19/12 às 18h</strong>.
        </p>
        <p className="mt-4">
          <span className="block font-display text-sm font-semibold uppercase tracking-widest text-ciano">Local</span>
          {EVENTO.local}
        </p>
      </section>

      <p className="mt-8 text-sm">
        <Link href="/" className="link">Voltar ao início</Link>
      </p>
    </main>
  );
}

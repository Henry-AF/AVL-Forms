import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { EVENTO } from "@/lib/inscricao";
import { Formulario } from "./formulario";

async function inscricoesEncerradas() {
  await connection(); // consulta a cada visita, nunca no build
  try {
    const { data } = await supabaseAdmin().from("evento").select("encerra_em").single();
    return data ? new Date(data.encerra_em) <= new Date() : false;
  } catch {
    return false;
  }
}

// Lido a cada visita (as inscrições podem encerrar a qualquer momento).
async function Painel() {
  if (await inscricoesEncerradas()) {
    return (
      <div role="status" className="py-8 text-center">
        <p className="font-display text-3xl font-extrabold uppercase leading-tight">Inscrições encerradas</p>
        <p className="mt-3 text-cinza">Obrigado pelo interesse. Nos vemos no evento!</p>
      </div>
    );
  }
  return <Formulario />;
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col pb-14">
      <Image
        src="/participantes.png"
        alt="Participantes do evento: Lucão, Pr. Jeff e DJ Maqvi"
        width={453}
        height={266}
        priority
        sizes="(min-width: 576px) 576px, 100vw"
        className="h-auto w-full"
      />
      <div aria-hidden className="holografico h-1 w-full" />

      <div className="px-6 sm:px-14">
        <header className="mt-8 flex items-baseline justify-between font-display text-3xl font-extrabold uppercase text-ciano sm:text-4xl">
          <p>{EVENTO.dia}</p>
          <p>{EVENTO.hora}</p>
        </header>

        <h1 className="mt-8 font-display text-5xl font-extrabold uppercase leading-[1.05] sm:text-6xl">
          Inscrição
          <span className="mt-2 block text-3xl font-semibold text-magenta sm:text-4xl">{EVENTO.nome}</span>
        </h1>

        <p className="mt-8 text-lg leading-snug">
          <span className="block font-display text-sm font-semibold uppercase tracking-widest text-ciano">Local</span>
          {EVENTO.local}
        </p>

        <section className="painel mt-10 p-6">
          <Suspense fallback={<p role="status" className="py-8 text-center font-bold">Carregando…</p>}>
            <Painel />
          </Suspense>
        </section>

        <footer className="mt-8 text-sm">
          <a href="/privacidade" className="link">Aviso de privacidade</a>
        </footer>
      </div>
    </main>
  );
}

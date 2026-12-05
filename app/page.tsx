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
        <p className="font-display text-4xl uppercase leading-none">Inscrições encerradas</p>
        <p className="mt-3">Obrigado pelo interesse. Nos vemos no evento!</p>
      </div>
    );
  }
  return <Formulario />;
}

export default function Home() {
  return (
    <main className="sobre-azul mx-auto flex min-h-dvh max-w-xl flex-col overflow-hidden pb-14 text-creme">
      <Image
        src="/participantes.png"
        alt="Participantes do evento: Lucão, Pr. Jeff e DJ Maqvi"
        width={453}
        height={266}
        priority
        sizes="(min-width: 576px) 576px, 100vw"
        className="h-auto w-full"
      />

      <div className="px-6 sm:px-14">
        <header className="mt-8 flex items-start justify-between">
          <p className="font-display text-5xl uppercase leading-[0.92] text-amarelo">{EVENTO.dia}</p>
          <p className="font-display text-5xl uppercase leading-[0.92] text-amarelo">{EVENTO.hora}</p>
        </header>

        <div className="relative mt-10">
          {/* cunha laranja sangrando pela borda, atrás do título */}
          <div aria-hidden className="pointer-events-none absolute -right-24 top-8 h-32 w-[130%] origin-right -rotate-12 bg-laranja" />
          <h1 className="relative -rotate-3 bg-laranja px-4 py-3 font-display text-6xl uppercase leading-[0.92] text-preto sm:text-7xl">
            Inscrição
            <span className="block text-4xl sm:text-5xl">{EVENTO.nome}</span>
          </h1>
        </div>

        <p className="mt-8 text-lg font-semibold leading-snug">
          <span className="block font-display text-2xl uppercase tracking-wide text-amarelo">Local</span>
          {EVENTO.local}
        </p>

        <section className="mt-10 bg-creme p-6 text-preto">
          <Suspense fallback={<p role="status" className="py-8 text-center font-semibold">Carregando…</p>}>
            <Painel />
          </Suspense>
        </section>

        <footer className="mt-8 text-sm">
          <a href="/privacidade" className="font-extrabold underline">Aviso de privacidade</a>
        </footer>
      </div>
    </main>
  );
}

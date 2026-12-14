import { redirect } from "next/navigation";
import { supabaseSessao } from "@/lib/supabase/server";
import { FormEntrar } from "./form";

export const metadata = { title: "Entrar — Painel AVL Avalanche" };

export default async function Entrar() {
  const supabase = await supabaseSessao();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/painel");

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-14">
      <p className="font-display text-sm font-semibold uppercase tracking-widest text-ciano">Organização</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[1.05]">Painel de inscrições</h1>
      <section className="painel mt-8 p-6">
        <FormEntrar />
      </section>
      <p className="mt-6 text-sm text-cinza">Acesso só para a equipe de organização.</p>
    </main>
  );
}

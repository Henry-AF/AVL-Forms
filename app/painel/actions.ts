"use server";

import { redirect } from "next/navigation";
import { supabaseSessao } from "@/lib/supabase/server";

export type EstadoEntrar = { erro?: string } | undefined;

export async function entrar(_: EstadoEntrar, dados: FormData): Promise<EstadoEntrar> {
  const email = String(dados.get("email") ?? "").trim();
  const senha = String(dados.get("senha") ?? "");
  if (!email || !senha) return { erro: "Informe e-mail e senha." };

  const supabase = await supabaseSessao();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) return { erro: "E-mail ou senha incorretos." };
  redirect("/painel");
}

export async function sair() {
  const supabase = await supabaseSessao();
  await supabase.auth.signOut();
  redirect("/painel/entrar");
}

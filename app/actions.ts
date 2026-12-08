"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  CONSENTIMENTO_VERSAO,
  inscricaoSchema,
  somenteDigitos,
  type InscricaoEntrada,
} from "@/lib/inscricao";

export type ResultadoInscricao =
  | { ok: false; tipo: "validacao"; campos: Record<string, string> }
  | { ok: false; tipo: "duplicado" | "encerrado" | "lotado" | "robo" | "erro" };

async function verificarTurnstile(token: string | undefined) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // desligado em desenvolvimento
  if (!token) return false;
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  });
  const j = (await r.json()) as { success?: boolean };
  return j.success === true;
}

export async function enviarInscricao(
  entrada: InscricaoEntrada,
  turnstileToken?: string,
): Promise<ResultadoInscricao> {
  const parsed = inscricaoSchema.safeParse(entrada);
  if (!parsed.success) {
    const campos: Record<string, string> = {};
    for (const i of parsed.error.issues) campos[String(i.path[0])] ??= i.message;
    return { ok: false, tipo: "validacao", campos };
  }
  const v = parsed.data;

  if (!(await verificarTurnstile(turnstileToken))) return { ok: false, tipo: "robo" };

  const { data: status, error } = await supabaseAdmin().rpc("inscrever", {
    p_nome: v.nome,
    p_data_nascimento: v.data_nascimento,
    p_igreja: v.igreja,
    p_cidade: v.cidade,
    p_uf: v.uf,
    p_contato: v.contato,
    p_responsavel_nome: v.responsavel_nome || null,
    p_responsavel_contato: somenteDigitos(v.responsavel_contato) || null,
    p_consentimento_versao: CONSENTIMENTO_VERSAO,
  });

  // Nunca registrar dados pessoais em log.
  if (error || typeof status !== "string") return { ok: false, tipo: "erro" };

  if (status === "duplicado") return { ok: false, tipo: "duplicado" };
  if (status === "encerrado") return { ok: false, tipo: "encerrado" };
  if (status === "lotado") return { ok: false, tipo: "lotado" };
  if (status !== "ok") return { ok: false, tipo: "erro" };

  redirect("/obrigado");
}

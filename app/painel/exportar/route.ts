import { NextResponse } from "next/server";
import { supabaseSessao } from "@/lib/supabase/server";
import { dataHoraLocal, idadeNoEvento, listarInscritos } from "@/lib/painel";

const celula = (v: string | number | null | undefined) => {
  const s = String(v ?? "");
  // Evita que o Excel interprete o texto como fórmula.
  const seguro = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${seguro.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  const supabase = await supabaseSessao();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/painel/entrar", request.url));
  const { data: org } = await supabase.from("organizadores").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!org) return new NextResponse("Sem acesso.", { status: 403 });

  const inscritos = await listarInscritos(supabase);
  const cabecalho = ["Nome", "Nascimento", "Idade no evento", "Igreja", "Cidade", "UF", "Contato", "Responsável", "Contato do responsável", "Inscrito em"];
  const linhas = inscritos.map((i) =>
    [
      i.nome, i.data_nascimento, idadeNoEvento(i.data_nascimento), i.igreja, i.cidade, i.uf, i.contato,
      i.responsavel_nome, i.responsavel_contato, dataHoraLocal(i.criado_em),
    ].map(celula).join(";"),
  );
  // BOM + ";" para abrir certo no Excel em português.
  const csv = "﻿" + [cabecalho.map(celula).join(";"), ...linhas].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inscritos-avl-avalanche.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

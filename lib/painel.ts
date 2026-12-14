import "server-only";
import { redirect } from "next/navigation";
import { supabaseSessao } from "@/lib/supabase/server";
import { idadeEm } from "@/lib/inscricao";

export type Inscrito = {
  id: string;
  nome: string;
  data_nascimento: string;
  igreja: string;
  cidade: string;
  uf: string;
  contato: string;
  responsavel_nome: string | null;
  responsavel_contato: string | null;
  criado_em: string;
};

const COLUNAS =
  "id, nome, data_nascimento, igreja, cidade, uf, contato, responsavel_nome, responsavel_contato, criado_em";
const FUSO = "America/Sao_Paulo";
const DATA_EVENTO = new Date("2026-12-19T12:00:00-03:00");

/** Garante sessão de organizador; senão manda para o login. */
export async function exigirOrganizador() {
  const supabase = await supabaseSessao();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/painel/entrar");
  const { data: org } = await supabase.from("organizadores").select("user_id").eq("user_id", user.id).maybeSingle();
  return { supabase, user, organizador: Boolean(org) };
}

type Sessao = Awaited<ReturnType<typeof supabaseSessao>>;

/** Todas as inscrições (em páginas de 1000, o limite do Supabase). */
export async function listarInscritos(supabase: Sessao): Promise<Inscrito[]> {
  const todos: Inscrito[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase
      .from("inscritos")
      .select(COLUNAS)
      .order("criado_em", { ascending: false })
      .range(de, de + 999);
    if (error) throw new Error("Não foi possível ler as inscrições.");
    todos.push(...(data as Inscrito[]));
    if (!data || data.length < 1000) return todos;
  }
}

export async function lerEvento(supabase: Sessao) {
  const { data } = await supabase.from("evento").select("nome, data_evento, encerra_em, vagas").single();
  return data as { nome: string; data_evento: string; encerra_em: string; vagas: number | null } | null;
}

/** yyyy-mm-dd no fuso de Brasília. */
export function diaLocal(iso: string | Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(iso),
  );
}

export function dataHoraLocal(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

export const idadeNoEvento = (nascimento: string) => idadeEm(nascimento, DATA_EVENTO);

export const FAIXAS = [
  { nome: "Até 12", min: 0, max: 12 },
  { nome: "13–17", min: 13, max: 17 },
  { nome: "18–24", min: 18, max: 24 },
  { nome: "25–34", min: 25, max: 34 },
  { nome: "35+", min: 35, max: 200 },
] as const;

export type Barra = { rotulo: string; valor: number; detalhe?: string };

function topN(contagem: Map<string, number>, n: number): Barra[] {
  return [...contagem.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
    .slice(0, n)
    .map(([rotulo, valor]) => ({ rotulo, valor }));
}

/** Agrupa igrejas escritas de jeitos diferentes ("Bola de neve" = "BOLA DE NEVE"). */
const chave = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export function calcularResumo(inscritos: Inscrito[], agora = new Date()) {
  const hoje = diaLocal(agora);
  const seteDiasAtras = new Date(agora.getTime() - 6 * 86400000);
  const inicio7 = diaLocal(seteDiasAtras);

  const porDia = new Map<string, number>();
  const cidades = new Map<string, number>();
  const igrejasNome = new Map<string, string>();
  const igrejas = new Map<string, number>();
  const faixas = FAIXAS.map((f) => ({ ...f, valor: 0 }));
  let menores = 0;
  let somaIdade = 0;

  for (const i of inscritos) {
    const dia = diaLocal(i.criado_em);
    porDia.set(dia, (porDia.get(dia) ?? 0) + 1);

    const cidade = `${i.cidade} – ${i.uf}`;
    cidades.set(cidade, (cidades.get(cidade) ?? 0) + 1);

    const k = chave(i.igreja);
    if (!igrejasNome.has(k)) igrejasNome.set(k, i.igreja.trim());
    igrejas.set(k, (igrejas.get(k) ?? 0) + 1);

    const idade = idadeNoEvento(i.data_nascimento);
    somaIdade += idade;
    if (idade < 18) menores++;
    const f = faixas.find((x) => idade >= x.min && idade <= x.max);
    if (f) f.valor++;
  }

  // Série diária contínua, do primeiro dia com inscrição até hoje (dias sem inscrição = 0).
  const dias: Barra[] = [];
  if (inscritos.length) {
    const primeiro = [...porDia.keys()].sort()[0];
    for (let d = new Date(`${primeiro}T12:00:00-03:00`); diaLocal(d) <= hoje; d = new Date(d.getTime() + 86400000)) {
      const k = diaLocal(d);
      const [, m, dd] = k.split("-");
      dias.push({ rotulo: `${dd}/${m}`, valor: porDia.get(k) ?? 0 });
    }
  }

  return {
    total: inscritos.length,
    hoje: porDia.get(hoje) ?? 0,
    ultimos7: inscritos.filter((i) => diaLocal(i.criado_em) >= inicio7).length,
    menores,
    idadeMedia: inscritos.length ? Math.round(somaIdade / inscritos.length) : 0,
    cidadesDistintas: cidades.size,
    porDia: dias,
    faixas: faixas.map((f) => ({ rotulo: f.nome, valor: f.valor })),
    cidades: topN(cidades, 8),
    igrejas: topN(igrejas, 8).map((b) => ({ ...b, rotulo: igrejasNome.get(b.rotulo) ?? b.rotulo })),
  };
}

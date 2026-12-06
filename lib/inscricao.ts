import { z } from "zod";

export const CONSENTIMENTO_VERSAO = "2026-12-v1";

export const EVENTO = {
  nome: "AVL Avalanche",
  dia: "19 DEZ",
  hora: "17h",
  local: "Av. Pref. Jonas Banks Leite, 827 – Centro, Registro – SP",
} as const;

export const GRUPOS = {
  vermelho: { nome: "Vermelho", fundo: "#d1002c", texto: "#f5f5f7" },
  azul: { nome: "Azul", fundo: "#0a4de8", texto: "#f5f5f7" },
  verde: { nome: "Verde", fundo: "#2ee84a", texto: "#050506" },
  amarelo: { nome: "Amarelo", fundo: "#ffd21a", texto: "#050506" },
} as const;

export type Cor = keyof typeof GRUPOS;

export const somenteDigitos = (v: string) => v.replace(/\D/g, "");

export function formatarTelefone(v: string) {
  const d = somenteDigitos(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Idade completa em `ref` (data ISO yyyy-mm-dd, sem fuso). */
export function idadeEm(nascimento: string, ref: Date = new Date()) {
  const [a, m, d] = nascimento.split("-").map(Number);
  let idade = ref.getFullYear() - a;
  const antes =
    ref.getMonth() + 1 < m || (ref.getMonth() + 1 === m && ref.getDate() < d);
  if (antes) idade -= 1;
  return idade;
}

const telefone = z
  .string()
  .transform(somenteDigitos)
  .refine((d) => /^[1-9]{2}9?\d{8}$/.test(d), "Informe DDD e número válidos.");

const nomeCompleto = z
  .string()
  .trim()
  .min(1, "Informe o nome completo.")
  .refine((n) => n.split(/\s+/).length >= 2, "Informe nome e sobrenome.")
  .max(120, "Nome muito longo.");

export const inscricaoSchema = z
  .object({
    nome: nomeCompleto,
    data_nascimento: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data de nascimento.")
      .refine((v) => !Number.isNaN(Date.parse(v)), "Data inválida.")
      .refine((v) => new Date(v + "T00:00:00") <= new Date(), "A data não pode ser futura.")
      .refine((v) => idadeEm(v) < 120, "Data inválida."),
    igreja: z.string().trim().min(1, "Informe a igreja ou marque “Não frequento”.").max(120),
    cidade: z.string().trim().min(1, "Selecione a cidade.").max(120),
    uf: z.string().length(2, "Selecione a UF."),
    contato: telefone,
    responsavel_nome: z.string().trim().max(120).optional().default(""),
    responsavel_contato: z.string().optional().default(""),
    consentimento: z.literal(true, "É preciso aceitar para se inscrever."),
  })
  .superRefine((v, ctx) => {
    const idade = idadeEm(v.data_nascimento);
    // Data futura já tem erro próprio; só exige responsável de quem é menor de fato.
    if (idade >= 18 || idade < 0) return;
    if (v.responsavel_nome.split(/\s+/).filter(Boolean).length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["responsavel_nome"],
        message: "Informe nome e sobrenome do responsável.",
      });
    }
    const d = somenteDigitos(v.responsavel_contato);
    if (!/^[1-9]{2}9?\d{8}$/.test(d)) {
      ctx.addIssue({
        code: "custom",
        path: ["responsavel_contato"],
        message: "Informe DDD e número do responsável.",
      });
    }
  });

export type InscricaoEntrada = z.input<typeof inscricaoSchema>;

"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { enviarInscricao } from "./actions";
import {
  formatarTelefone,
  idadeEm,
  inscricaoSchema,
  type InscricaoEntrada,
} from "@/lib/inscricao";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

const MENSAGENS = {
  duplicado: "Você já está inscrito. Se esqueceu seu grupo, fale com a organização no evento.",
  encerrado: "As inscrições estão encerradas.",
  lotado: "As vagas acabaram.",
  robo: "Não foi possível confirmar que você não é um robô. Recarregue a página e tente de novo.",
  erro: "Algo deu errado. Tente novamente em instantes.",
} as const;

function Campo({
  id, rotulo, erro, children, ajuda,
}: { id: string; rotulo: string; erro?: string; children: React.ReactNode; ajuda?: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold">{rotulo}</label>
      {ajuda && <p id={`${id}-ajuda`} className="mt-1 text-sm text-cinza">{ajuda}</p>}
      <div className="mt-1.5">{children}</div>
      {erro && <p id={`${id}-erro`} role="alert" className="mensagem-erro">{erro}</p>}
    </div>
  );
}

export function Formulario() {
  const [cidades, setCidades] = useState<{ uf: string; lista: string[] }>({ uf: "", lista: [] });
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const {
    register, handleSubmit, control, setValue, setError, formState: { errors },
  } = useForm<InscricaoEntrada>({
    resolver: zodResolver(inscricaoSchema),
    defaultValues: { consentimento: false as unknown as true },
  });

  const nascimento = useWatch({ control, name: "data_nascimento" });
  const uf = useWatch({ control, name: "uf" });
  const menor = /^\d{4}-\d{2}-\d{2}$/.test(nascimento ?? "") && idadeEm(nascimento) < 18;

  useEffect(() => {
    if (!uf) return;
    const ctrl = new AbortController();
    setValue("cidade", "");
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((l: { nome: string }[]) => setCidades({ uf, lista: l.map((m) => m.nome) }))
      .catch(() => {});
    return () => ctrl.abort();
  }, [uf, setValue]);

  // Carregando = a UF escolhida ainda não tem lista própria.
  const carregandoCidades = Boolean(uf) && cidades.uf !== uf;
  const listaCidades = cidades.uf === uf ? cidades.lista : [];

  const props = (n: keyof InscricaoEntrada) => ({
    id: n,
    "aria-invalid": errors[n] ? (true as const) : undefined,
    "aria-describedby": errors[n] ? `${n}-erro` : undefined,
  });
  const msg = (n: keyof InscricaoEntrada) => errors[n]?.message as string | undefined;

  const enviar = handleSubmit((valores) => {
    setAviso(null);
    const token = (document.querySelector('[name="cf-turnstile-response"]') as HTMLInputElement | null)?.value;
    iniciar(async () => {
      const r = await enviarInscricao(valores, token);
      if (!r) return; // redirecionou
      if (r.tipo === "validacao") {
        for (const [campo, m] of Object.entries(r.campos)) setError(campo as keyof InscricaoEntrada, { message: m });
        setAviso("Confira os campos destacados.");
      } else setAviso(MENSAGENS[r.tipo]);
    });
  });

  return (
    <form onSubmit={enviar} noValidate className="space-y-6">
      <Campo id="nome" rotulo="Nome completo" erro={msg("nome")}>
        <input {...register("nome")} {...props("nome")} className="campo" autoComplete="name" />
      </Campo>

      <Campo id="data_nascimento" rotulo="Data de nascimento" erro={msg("data_nascimento")}>
        <input type="date" {...register("data_nascimento")} {...props("data_nascimento")} className="campo" autoComplete="bday" />
      </Campo>

      <Campo id="igreja" rotulo="Igreja que você frequenta" erro={msg("igreja")}
        ajuda="Digite o nome da igreja. Se não frequenta, escreva “Não frequento”.">
        <input {...register("igreja")} {...props("igreja")} className="campo" autoComplete="off" />
      </Campo>

      <div className="grid grid-cols-[96px_1fr] gap-4">
        <Campo id="uf" rotulo="UF" erro={msg("uf")}>
          <select {...register("uf")} {...props("uf")} className="campo" defaultValue="">
            <option value="" disabled>—</option>
            {UFS.map((u) => <option key={u}>{u}</option>)}
          </select>
        </Campo>
        <Campo id="cidade" rotulo="Cidade" erro={msg("cidade")}>
          <select {...register("cidade")} {...props("cidade")} className="campo" disabled={!uf || carregandoCidades} defaultValue="">
            <option value="" disabled>{!uf ? "Escolha a UF" : carregandoCidades ? "Carregando…" : "Selecione"}</option>
            {listaCidades.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
      </div>

      <Campo id="contato" rotulo="Número para contato (WhatsApp)" erro={msg("contato")}>
        <input
          {...register("contato", { onChange: (e) => setValue("contato", formatarTelefone(e.target.value)) })}
          {...props("contato")} className="campo" inputMode="tel" autoComplete="tel-national" placeholder="(21) 99999-9999"
        />
      </Campo>

      {menor && (
        <fieldset className="space-y-6 rounded-md border-2 border-borda p-4">
          <legend className="px-2 font-display text-xs font-semibold uppercase tracking-wide text-ciano">Responsável (menor de 18 anos)</legend>
          <Campo id="responsavel_nome" rotulo="Nome do responsável" erro={msg("responsavel_nome")}>
            <input {...register("responsavel_nome")} {...props("responsavel_nome")} className="campo" />
          </Campo>
          <Campo id="responsavel_contato" rotulo="Contato do responsável" erro={msg("responsavel_contato")}>
            <input
              {...register("responsavel_contato", { onChange: (e) => setValue("responsavel_contato", formatarTelefone(e.target.value)) })}
              {...props("responsavel_contato")} className="campo" inputMode="tel"
            />
          </Campo>
        </fieldset>
      )}

      <div>
        <label className="flex items-start gap-3 text-sm leading-snug">
          <input type="checkbox" {...register("consentimento")} {...props("consentimento")} className="mt-0.5 size-6 shrink-0 accent-ciano" />
          <span>
            {menor ? "Eu, responsável, autorizo" : "Autorizo"} o uso dos dados informados, inclusive a igreja que frequento
            (dado sensível), apenas para organizar este evento, conforme o{" "}
            <Link href="/privacidade" target="_blank" className="link">aviso de privacidade</Link>.
          </span>
        </label>
        {msg("consentimento") && <p id="consentimento-erro" role="alert" className="mensagem-erro">{msg("consentimento")}</p>}
      </div>

      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        <>
          <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
        </>
      )}

      {aviso && <p role="alert" className="rounded-sm border-2 border-erro bg-preto p-3 font-bold text-erro">{aviso}</p>}

      <button type="submit" className="botao w-full" disabled={pendente}>
        {pendente ? "Enviando…" : "Quero me inscrever"}
      </button>
    </form>
  );
}

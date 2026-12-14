import Link from "next/link";
import { formatarTelefone } from "@/lib/inscricao";
import {
  calcularResumo,
  dataHoraLocal,
  exigirOrganizador,
  idadeNoEvento,
  lerEvento,
  listarInscritos,
} from "@/lib/painel";
import { sair } from "./actions";
import { BarrasHorizontais, ColunasPorDia } from "./graficos";
import { ListaInscritos, type Linha } from "./lista";

export const metadata = { title: "Painel — AVL Avalanche" };

function Indicador({ rotulo, valor, detalhe }: { rotulo: string; valor: string | number; detalhe?: string }) {
  return (
    <div className="painel p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-cinza">{rotulo}</p>
      <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{valor}</p>
      {detalhe && <p className="mt-1 text-sm text-cinza">{detalhe}</p>}
    </div>
  );
}

function Bloco({ titulo, children, className = "" }: { titulo: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`painel p-6 ${className}`}>
      <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-ciano">{titulo}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Cabecalho({ email }: { email?: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-ciano">AVL Avalanche</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold uppercase sm:text-4xl">Painel de inscrições</h1>
      </div>
      <form action={sair} className="flex items-center gap-3 text-sm">
        {email && <span className="text-cinza">{email}</span>}
        <button type="submit" className="link cursor-pointer">Sair</button>
      </form>
    </header>
  );
}

export default async function Painel() {
  const { supabase, user, organizador } = await exigirOrganizador();

  if (!organizador) {
    return (
      <main className="mx-auto min-h-dvh max-w-6xl px-6 py-10">
        <Cabecalho email={user.email} />
        <section className="painel mt-10 max-w-xl p-6">
          <h2 className="font-display text-xl font-extrabold uppercase">Sem acesso</h2>
          <p className="mt-3 text-cinza">
            Sua conta entrou, mas ainda não está na lista de organizadores. Peça a quem administra o evento para liberar o seu acesso.
          </p>
        </section>
      </main>
    );
  }

  const [inscritos, evento] = await Promise.all([listarInscritos(supabase), lerEvento(supabase)]);
  const r = calcularResumo(inscritos);
  const encerra = evento ? new Date(evento.encerra_em) : null;
  const aberto = encerra ? encerra > new Date() : true;

  const linhas: Linha[] = inscritos.map((i) => ({
    id: i.id,
    nome: i.nome,
    idade: idadeNoEvento(i.data_nascimento),
    igreja: i.igreja,
    cidade: `${i.cidade} – ${i.uf}`,
    contato: formatarTelefone(i.contato),
    whatsapp: i.contato,
    responsavel: i.responsavel_nome
      ? `${i.responsavel_nome}${i.responsavel_contato ? ` · ${formatarTelefone(i.responsavel_contato)}` : ""}`
      : null,
    quando: dataHoraLocal(i.criado_em),
  }));

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-6 pb-16 pt-10">
      <Cabecalho email={user.email} />

      <p className="mt-4 text-sm">
        <span
          className={`mr-2 inline-block rounded-sm px-2 py-0.5 text-xs font-bold uppercase ${aberto ? "bg-ciano text-preto" : "bg-borda text-branco"}`}
        >
          {aberto ? "Inscrições abertas" : "Inscrições encerradas"}
        </span>
        {encerra && <span className="text-cinza">{aberto ? "Fecham" : "Fecharam"} em {dataHoraLocal(encerra.toISOString())}</span>}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Indicador
          rotulo="Inscritos"
          valor={r.total}
          detalhe={evento?.vagas ? `${Math.max(evento.vagas - r.total, 0)} vagas restantes de ${evento.vagas}` : "Sem limite de vagas"}
        />
        <Indicador rotulo="Hoje" valor={r.hoje} detalhe={`${r.ultimos7} nos últimos 7 dias`} />
        <Indicador rotulo="Menores de 18" valor={r.menores} detalhe="Com responsável informado" />
        <Indicador rotulo="Idade média" valor={r.idadeMedia} detalhe={`${r.cidadesDistintas} cidades diferentes`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Bloco titulo="Inscrições por dia" className="lg:col-span-2">
          <ColunasPorDia dados={r.porDia} titulo="Inscrições por dia" />
        </Bloco>
        <Bloco titulo="Faixa etária">
          <BarrasHorizontais dados={r.faixas} titulo="Inscritos por faixa etária" total={r.total} />
        </Bloco>
        <Bloco titulo="Cidades">
          <BarrasHorizontais dados={r.cidades} titulo="Cidades com mais inscritos" total={r.total} />
        </Bloco>
        <Bloco titulo="Igrejas" className="lg:col-span-2">
          <BarrasHorizontais dados={r.igrejas} titulo="Igrejas com mais inscritos" total={r.total} />
        </Bloco>
      </div>

      <section className="painel mt-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-ciano">Inscritos</h2>
          <Link href="/painel/exportar" prefetch={false} className="link text-sm">Baixar planilha (CSV)</Link>
        </div>
        <div className="mt-5">
          <ListaInscritos linhas={linhas} />
        </div>
      </section>

      <p className="mt-6 text-xs text-cinza">
        Dados pessoais e sensíveis (igreja). Use só para organizar o evento, conforme o <Link href="/privacidade" className="link">aviso de privacidade</Link>.
      </p>
    </main>
  );
}

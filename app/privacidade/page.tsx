import Link from "next/link";
import { CONSENTIMENTO_VERSAO } from "@/lib/inscricao";

export const metadata = { title: "Privacidade — AVL Avalanche" };

// RASCUNHO: o controlador, o contato e o prazo de guarda precisam ser
// confirmados pela organização e revisados por quem entende de LGPD.
export default function Privacidade() {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-6 py-10">
      <h1 className="font-display text-4xl font-extrabold uppercase leading-[1.05]">Aviso de privacidade</h1>
      <p className="mt-2 text-sm text-cinza">Versão {CONSENTIMENTO_VERSAO}</p>

      <div className="painel mt-8 space-y-6 p-6 leading-relaxed">
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Quem coleta</h2>
          <p>[ORGANIZAÇÃO — preencher], responsável pelo AVL Avalanche. Contato: [E-MAIL — preencher].</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Quais dados</h2>
          <p>Nome, data de nascimento, igreja que você frequenta, cidade, telefone e, para menores de 18 anos, nome e telefone do responsável.</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Para quê</h2>
          <p>Organizar o evento: dividir os participantes em grupos por cor, conferir a lista na entrada e entender o perfil do público (faixa etária, cidades e igrejas).</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Dado sensível</h2>
          <p>A igreja que você frequenta pode revelar convicção religiosa, que a lei trata como dado sensível. Só tratamos esse dado com o seu consentimento, para as finalidades acima.</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Quem acessa</h2>
          <p>Apenas a equipe de organização autorizada. Não vendemos nem compartilhamos os dados.</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Por quanto tempo</h2>
          <p>[PRAZO — preencher]. Depois disso, os dados são excluídos ou anonimizados.</p>
        </section>
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-ciano">Seus direitos</h2>
          <p>Você pode pedir acesso, correção ou exclusão dos dados, e retirar o consentimento a qualquer momento, pelo contato acima.</p>
        </section>
      </div>

      <p className="mt-10"><Link href="/" className="link">Voltar à inscrição</Link></p>
    </main>
  );
}

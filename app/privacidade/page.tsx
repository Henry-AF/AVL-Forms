import Link from "next/link";
import { CONSENTIMENTO_VERSAO } from "@/lib/inscricao";

export const metadata = { title: "Privacidade — AVL Avalanche" };

// RASCUNHO: o controlador, o contato e o prazo de guarda precisam ser
// confirmados pela organização e revisados por quem entende de LGPD.
export default function Privacidade() {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl bg-creme px-6 py-10 text-preto">
      <h1 className="font-display text-5xl uppercase leading-[0.95]">Aviso de privacidade</h1>
      <p className="mt-2 text-sm">Versão {CONSENTIMENTO_VERSAO}</p>

      <div className="mt-8 space-y-6 leading-relaxed">
        <section>
          <h2 className="font-extrabold">Quem coleta</h2>
          <p>[ORGANIZAÇÃO — preencher], responsável pelo AVL Avalanche. Contato: [E-MAIL — preencher].</p>
        </section>
        <section>
          <h2 className="font-extrabold">Quais dados</h2>
          <p>Nome, data de nascimento, igreja que você frequenta, cidade, telefone e, para menores de 18 anos, nome e telefone do responsável.</p>
        </section>
        <section>
          <h2 className="font-extrabold">Para quê</h2>
          <p>Organizar o evento: dividir os participantes em grupos por cor, conferir a lista na entrada e entender o perfil do público (faixa etária, cidades e igrejas).</p>
        </section>
        <section>
          <h2 className="font-extrabold">Dado sensível</h2>
          <p>A igreja que você frequenta pode revelar convicção religiosa, que a lei trata como dado sensível. Só tratamos esse dado com o seu consentimento, para as finalidades acima.</p>
        </section>
        <section>
          <h2 className="font-extrabold">Quem acessa</h2>
          <p>Apenas a equipe de organização autorizada. Não vendemos nem compartilhamos os dados.</p>
        </section>
        <section>
          <h2 className="font-extrabold">Por quanto tempo</h2>
          <p>[PRAZO — preencher]. Depois disso, os dados são excluídos ou anonimizados.</p>
        </section>
        <section>
          <h2 className="font-extrabold">Seus direitos</h2>
          <p>Você pode pedir acesso, correção ou exclusão dos dados, e retirar o consentimento a qualquer momento, pelo contato acima.</p>
        </section>
      </div>

      <p className="mt-10"><Link href="/" className="font-extrabold underline">Voltar à inscrição</Link></p>
    </main>
  );
}

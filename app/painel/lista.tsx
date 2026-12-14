"use client";

import { useMemo, useState } from "react";

export type Linha = {
  id: string;
  nome: string;
  idade: number;
  igreja: string;
  cidade: string;
  contato: string;
  whatsapp: string;
  responsavel: string | null;
  quando: string;
};

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ListaInscritos({ linhas }: { linhas: Linha[] }) {
  const [busca, setBusca] = useState("");
  const filtradas = useMemo(() => {
    const q = normalizar(busca.trim());
    if (!q) return linhas;
    const digitos = q.replace(/\D/g, "");
    return linhas.filter(
      (l) =>
        normalizar(`${l.nome} ${l.igreja} ${l.cidade}`).includes(q) ||
        (digitos.length >= 3 && l.whatsapp.includes(digitos)),
    );
  }, [busca, linhas]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-sm">
          <label htmlFor="busca" className="block text-sm font-bold">Buscar</label>
          <input
            id="busca"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nome, igreja, cidade ou telefone"
            className="campo mt-1.5"
          />
        </div>
        <p className="text-sm text-cinza" aria-live="polite">
          {filtradas.length} de {linhas.length}
        </p>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-cinza">
            <tr className="border-b border-borda">
              <th className="py-2 pr-3 font-semibold">Nome</th>
              <th className="py-2 pr-3 font-semibold">Idade</th>
              <th className="py-2 pr-3 font-semibold">Igreja</th>
              <th className="py-2 pr-3 font-semibold">Cidade</th>
              <th className="py-2 pr-3 font-semibold">Contato</th>
              <th className="py-2 font-semibold">Inscrição</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((l) => (
              <tr key={l.id} className="border-b border-white/10 align-top hover:bg-white/5">
                <td className="py-2.5 pr-3 font-bold">{l.nome}</td>
                <td className="py-2.5 pr-3 tabular-nums">
                  {l.idade}
                  {l.responsavel && (
                    <span className="mt-0.5 block text-xs text-cinza">Resp.: {l.responsavel}</span>
                  )}
                </td>
                <td className="py-2.5 pr-3">{l.igreja}</td>
                <td className="py-2.5 pr-3">{l.cidade}</td>
                <td className="py-2.5 pr-3 whitespace-nowrap">
                  <a href={`https://wa.me/55${l.whatsapp}`} target="_blank" rel="noreferrer" className="link font-normal">
                    {l.contato}
                  </a>
                </td>
                <td className="py-2.5 whitespace-nowrap text-cinza">{l.quando}</td>
              </tr>
            ))}
            {!filtradas.length && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-cinza">Nenhuma inscrição encontrada.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

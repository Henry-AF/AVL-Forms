import type { Barra } from "@/lib/painel";

/** Colunas por dia: uma série, magenta; o valor aparece ao passar o mouse ou focar. */
export function ColunasPorDia({ dados, titulo }: { dados: Barra[]; titulo: string }) {
  if (!dados.length) return <p className="text-cinza">Ainda não há inscrições.</p>;
  const max = Math.max(...dados.map((d) => d.valor), 1);
  const pico = dados.reduce((a, b) => (b.valor > a.valor ? b : a));
  // Mostra um rótulo de data a cada N colunas para não encavalar.
  const passo = Math.ceil(dados.length / 8);

  return (
    <figure>
      <div className="relative h-48 pl-8">
        {/* grade recessiva: topo e meio */}
        <div aria-hidden className="absolute inset-x-8 top-0 border-t border-white/10" />
        <div aria-hidden className="absolute inset-x-8 top-1/2 border-t border-white/10" />
        <span aria-hidden className="absolute left-0 top-0 -translate-y-1/2 text-xs text-cinza">{max}</span>
        <span aria-hidden className="absolute bottom-0 left-0 translate-y-1/2 text-xs text-cinza">0</span>
        <ol role="list" aria-label={titulo} className="flex h-full items-end gap-[2px] border-b border-borda">
          {dados.map((d) => (
            <li
              key={d.rotulo}
              tabIndex={0}
              aria-label={`${d.rotulo}: ${d.valor} inscrições`}
              className="group relative flex h-full flex-1 items-end outline-none"
            >
              <span
                className="block w-full rounded-t-[4px] bg-magenta group-hover:brightness-125 group-focus-visible:brightness-125"
                style={{ height: `${(d.valor / max) * 100}%`, minHeight: d.valor ? 2 : 0 }}
              />
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-sm border border-borda bg-preto px-2 py-1 text-xs group-hover:block group-focus-visible:block"
              >
                <strong>{d.valor}</strong> em {d.rotulo}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden className="mt-2 flex gap-[2px] pl-8 text-[11px] text-cinza">
        {dados.map((d, i) => (
          <span key={d.rotulo} className="flex-1 text-center">{i % passo === 0 ? d.rotulo : ""}</span>
        ))}
      </div>
      <figcaption className="mt-3 text-sm text-cinza">
        Dia com mais inscrições: <strong className="text-branco">{pico.rotulo}</strong> ({pico.valor}).
      </figcaption>
    </figure>
  );
}

/** Barras horizontais com rótulo e valor escritos (sem depender da cor). */
export function BarrasHorizontais({ dados, titulo, total }: { dados: Barra[]; titulo: string; total: number }) {
  if (!dados.length) return <p className="text-cinza">Sem dados.</p>;
  const max = Math.max(...dados.map((d) => d.valor), 1);
  return (
    <ol role="list" aria-label={titulo} className="space-y-3">
      {dados.map((d) => (
        <li key={d.rotulo} className="group">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate" title={d.rotulo}>{d.rotulo}</span>
            <span className="shrink-0 tabular-nums">
              <strong>{d.valor}</strong>
              <span className="text-cinza"> · {total ? Math.round((d.valor / total) * 100) : 0}%</span>
            </span>
          </div>
          <div className="mt-1 h-2 rounded-r-[4px] bg-white/5">
            <div className="h-full rounded-r-[4px] bg-magenta group-hover:brightness-125" style={{ width: `${(d.valor / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

"use client";

import { useActionState } from "react";
import { entrar } from "../actions";

export function FormEntrar() {
  const [estado, acao, pendente] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-bold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="campo mt-1.5" />
      </div>
      <div>
        <label htmlFor="senha" className="block text-sm font-bold">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo mt-1.5" />
      </div>
      {estado?.erro && <p role="alert" className="mensagem-erro">{estado.erro}</p>}
      <button type="submit" className="botao w-full" disabled={pendente}>{pendente ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

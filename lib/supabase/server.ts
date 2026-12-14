import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase não configurado.");
  return { url, key };
}

/**
 * Cliente com a sessão do organizador (chave publicável + cookies).
 * Lê os dados pelas políticas de RLS: só quem está em `organizadores` vê as inscrições.
 */
export async function supabaseSessao() {
  const { url, key } = supabaseConfig();
  const loja = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) loja.set(name, value, options);
        } catch {
          // Em Server Components não dá para gravar cookies; o proxy renova a sessão.
        }
      },
    },
  });
}

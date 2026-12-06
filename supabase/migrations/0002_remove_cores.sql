-- AVL Avalanche — remove a distribuição de cores. A inscrição só registra a pessoa.

drop function if exists public.inscrever(text, date, text, text, text, text, text, text, text);

drop index if exists public.inscritos_cor_idx;
alter table public.inscritos drop column if exists cor;
drop type if exists public.cor_grupo;

-- Inscrição: toda a regra num só lugar, sob trava.
-- Retorna o status: 'ok' | 'duplicado' | 'encerrado' | 'lotado'.
create or replace function public.inscrever(
  p_nome                 text,
  p_data_nascimento      date,
  p_igreja               text,
  p_cidade               text,
  p_uf                   text,
  p_contato              text,
  p_responsavel_nome     text,
  p_responsavel_contato  text,
  p_consentimento_versao text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_evento   public.evento%rowtype;
  v_norm     text;
  v_idade    integer;
  v_total    integer;
begin
  select * into v_evento from public.evento;

  if now() >= v_evento.encerra_em then
    return 'encerrado';
  end if;

  v_norm := lower(extensions.unaccent(regexp_replace(trim(p_nome), '\s+', ' ', 'g')));
  v_idade := extract(year from age(current_date, p_data_nascimento));

  if p_data_nascimento > current_date then
    raise exception 'data_nascimento_futura';
  end if;

  if v_idade < 18 and (
       coalesce(trim(p_responsavel_nome), '') = ''
    or coalesce(p_responsavel_contato, '') = ''
  ) then
    raise exception 'responsavel_obrigatorio';
  end if;

  -- Uma inscrição por vez: a contagem de vagas fica exata.
  perform pg_advisory_xact_lock(hashtext('avl_inscricao'));

  if exists (
    select 1 from public.inscritos i
    where i.nome_normalizado = v_norm and i.contato = p_contato
  ) then
    return 'duplicado';
  end if;

  select count(*) into v_total from public.inscritos;
  if v_evento.vagas is not null and v_total >= v_evento.vagas then
    return 'lotado';
  end if;

  insert into public.inscritos (
    nome, nome_normalizado, data_nascimento, igreja, cidade, uf, contato,
    responsavel_nome, responsavel_contato, consentimento_em, consentimento_versao
  ) values (
    trim(p_nome), v_norm, p_data_nascimento, trim(p_igreja), trim(p_cidade), upper(p_uf), p_contato,
    case when v_idade < 18 then trim(p_responsavel_nome) end,
    case when v_idade < 18 then p_responsavel_contato end,
    now(), p_consentimento_versao
  );

  return 'ok';
end;
$$;

-- Só o servidor (service_role) chama a inscrição.
revoke all on function public.inscrever(text, date, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.inscrever(text, date, text, text, text, text, text, text, text) to service_role;

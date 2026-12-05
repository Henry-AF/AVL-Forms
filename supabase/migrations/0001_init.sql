-- AVL Avalanche — inscrições. Fase 1: tabelas, políticas e função de distribuição de cores.

create extension if not exists unaccent with schema extensions;

create type public.cor_grupo as enum ('vermelho', 'azul', 'verde', 'amarelo');

-- Configuração do evento (uma linha só).
create table public.evento (
  id             boolean primary key default true check (id),
  nome           text not null,
  data_evento    date not null,
  -- Instante em que as inscrições fecham (fim de 18/12, horário de Brasília).
  encerra_em     timestamptz not null,
  vagas          integer check (vagas is null or vagas > 0)
);

insert into public.evento (nome, data_evento, encerra_em)
values ('AVL Avalanche', date '2026-12-19', timestamptz '2026-12-19 00:00:00-03');

-- Sugestões de igreja (lista padronizada; a organização unifica nomes novos).
create table public.igrejas (
  id    serial primary key,
  nome  text not null unique
);
insert into public.igrejas (nome) values ('Bola de Neve Church'), ('Não frequento');

-- Quem pode ler os dados (usuários do Supabase Auth).
create table public.organizadores (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.inscritos (
  id                   uuid primary key default gen_random_uuid(),
  nome                 text not null,
  nome_normalizado     text not null,
  data_nascimento      date not null,
  igreja               text not null,
  cidade               text not null,
  uf                   char(2) not null,
  contato              text not null check (contato ~ '^[0-9]{10,11}$'),
  cor                  public.cor_grupo not null,
  responsavel_nome     text,
  responsavel_contato  text check (responsavel_contato is null or responsavel_contato ~ '^[0-9]{10,11}$'),
  consentimento_em     timestamptz not null,
  consentimento_versao text not null,
  criado_em            timestamptz not null default now(),
  unique (nome_normalizado, contato)
);

create index inscritos_cor_idx on public.inscritos (cor);

alter table public.evento        enable row level security;
alter table public.igrejas       enable row level security;
alter table public.organizadores enable row level security;
alter table public.inscritos     enable row level security;

create or replace function public.is_organizador()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.organizadores where user_id = (select auth.uid()));
$$;

-- Só organizadores leem. Ninguém (além do servidor com service_role) escreve.
create policy inscritos_leitura on public.inscritos
  for select to authenticated using (public.is_organizador());

create policy evento_leitura on public.evento
  for select to authenticated using (public.is_organizador());

create policy igrejas_leitura on public.igrejas
  for select to authenticated using (public.is_organizador());

create policy organizadores_proprio on public.organizadores
  for select to authenticated using (user_id = (select auth.uid()));

-- Inscrição: toda a regra num só lugar, sob trava.
-- Retorna (status, cor): 'ok' | 'duplicado' | 'encerrado' | 'lotado'.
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
returns table (status text, cor public.cor_grupo)
language plpgsql
security definer
set search_path = ''
as $
#variable_conflict use_column
declare
  v_evento   public.evento%rowtype;
  v_norm     text;
  v_idade    integer;
  v_cor      public.cor_grupo;
  v_total    integer;
begin
  select * into v_evento from public.evento;

  if now() >= v_evento.encerra_em then
    return query select 'encerrado'::text, null::public.cor_grupo;
    return;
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

  -- Uma inscrição por vez: mantém os grupos equilibrados.
  perform pg_advisory_xact_lock(hashtext('avl_inscricao'));

  if exists (
    select 1 from public.inscritos i
    where i.nome_normalizado = v_norm and i.contato = p_contato
  ) then
    return query select 'duplicado'::text, null::public.cor_grupo;
    return;
  end if;

  select count(*) into v_total from public.inscritos;
  if v_evento.vagas is not null and v_total >= v_evento.vagas then
    return query select 'lotado'::text, null::public.cor_grupo;
    return;
  end if;

  -- Cor com menos inscritos; empate sorteado.
  select c.cor into v_cor
  from unnest(enum_range(null::public.cor_grupo)) as c(cor)
  left join public.inscritos i on i.cor = c.cor
  group by c.cor
  order by count(i.id), random()
  limit 1;

  insert into public.inscritos (
    nome, nome_normalizado, data_nascimento, igreja, cidade, uf, contato, cor,
    responsavel_nome, responsavel_contato, consentimento_em, consentimento_versao
  ) values (
    trim(p_nome), v_norm, p_data_nascimento, trim(p_igreja), trim(p_cidade), upper(p_uf), p_contato, v_cor,
    case when v_idade < 18 then trim(p_responsavel_nome) end,
    case when v_idade < 18 then p_responsavel_contato end,
    now(), p_consentimento_versao
  );

  return query select 'ok'::text, v_cor;
end;
$$;

-- Só o servidor (service_role) chama a inscrição.
revoke all on function public.inscrever(text, date, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.inscrever(text, date, text, text, text, text, text, text, text) to service_role;

revoke all on function public.is_organizador() from public, anon;
grant execute on function public.is_organizador() to authenticated;

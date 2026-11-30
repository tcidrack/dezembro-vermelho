-- Quiz Dezembro Vermelho: estrutura no Supabase.
--
-- Este banco é compartilhado com outro sistema, por isso o quiz fica ISOLADO:
--   * as tabelas ficam no schema privado "dezembro_vermelho", que NÃO é exposto pela API;
--   * o site usa só a chave pública (anon) e só consegue chamar as duas funções "dv_" abaixo;
--   * nenhuma tabela ou configuração existente é alterada.
--
-- Como usar: SQL Editor > New query > cole tudo > Run. Pode rodar mais de uma vez.
-- Depois, defina a senha da página de resultados (bloco no final do arquivo).

create extension if not exists pgcrypto with schema extensions;

-- 1. Schema privado e tabelas -------------------------------------------------
create schema if not exists dezembro_vermelho;
revoke all on schema dezembro_vermelho from public, anon, authenticated;

create table if not exists dezembro_vermelho.respostas (
  id         bigint generated always as identity primary key,
  criado_em  timestamptz not null default now(),
  respostas  text[]      not null,  -- ex.: {mito,verdade,...}, na ordem das perguntas
  acertos    smallint    not null,  -- calculado pelo banco (dv_registrar_resposta)
  constraint respostas_tamanho check (cardinality(respostas) = 10),
  constraint respostas_valores check (respostas <@ array['mito', 'verdade']::text[]),
  constraint acertos_faixa     check (acertos between 0 and 10)
);

create table if not exists dezembro_vermelho.config (
  id          boolean primary key default true check (id),  -- só uma linha
  senha_hash  text not null                                 -- senha da página de resultados (bcrypt)
);

alter table dezembro_vermelho.respostas enable row level security;
alter table dezembro_vermelho.config    enable row level security;
revoke all on all tables in schema dezembro_vermelho from public, anon, authenticated;

-- 2. Registrar uma participação ---------------------------------------------
-- GABARITO: precisa ser igual ao de perguntas.js (mesma ordem).
create or replace function public.dv_registrar_resposta(p_respostas text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  gabarito constant text[] := array[
    'mito', 'verdade', 'mito', 'mito', 'mito',
    'verdade', 'verdade', 'mito', 'verdade', 'verdade'
  ];
  v_acertos smallint;
begin
  if p_respostas is null
     or cardinality(p_respostas) <> cardinality(gabarito)
     or array_position(p_respostas, null) is not null
     or not (p_respostas <@ array['mito', 'verdade']::text[]) then
    raise exception 'respostas_invalidas' using errcode = '22023';
  end if;

  select count(*) into v_acertos
  from generate_subscripts(p_respostas, 1) as i
  where p_respostas[i] = gabarito[i];

  insert into dezembro_vermelho.respostas (respostas, acertos)
  values (p_respostas, v_acertos);
end;
$$;

-- 3. Estatísticas para a página de resultados (exige a senha) ---------------
create or replace function public.dv_estatisticas(p_senha text)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_resultado json;
begin
  select senha_hash into v_hash from dezembro_vermelho.config where id;
  if v_hash is null or p_senha is null
     or extensions.crypt(p_senha, v_hash) <> v_hash then
    raise exception 'senha_incorreta' using errcode = '28P01';
  end if;

  select json_build_object(
    'total', (select count(*) from dezembro_vermelho.respostas),
    'media', (select coalesce(round(avg(acertos)::numeric, 2), 0) from dezembro_vermelho.respostas),
    'por_pergunta', (
      select json_agg(json_build_object('indice', i, 'mito', mito, 'verdade', verdade) order by i)
      from (
        select g.i,
               count(*) filter (where r.respostas[g.i] = 'mito')    as mito,
               count(*) filter (where r.respostas[g.i] = 'verdade') as verdade
        from generate_series(1, 10) as g(i)
        left join dezembro_vermelho.respostas r on true
        group by g.i
      ) t
    ),
    'distribuicao', (
      select json_agg(json_build_object('acertos', n, 'quantidade', coalesce(d.qtd, 0)) order by n)
      from generate_series(0, 10) as n
      left join (
        select acertos, count(*) as qtd from dezembro_vermelho.respostas group by acertos
      ) d on d.acertos = n
    )
  ) into v_resultado;

  return v_resultado;
end;
$$;

-- 4. Permissões: só o papel anon (chave pública) executa as duas funções -----
revoke all on function public.dv_registrar_resposta(text[]) from public, anon, authenticated;
revoke all on function public.dv_estatisticas(text)         from public, anon, authenticated;
grant execute on function public.dv_registrar_resposta(text[]) to anon;
grant execute on function public.dv_estatisticas(text)         to anon;


-- =============================================================================
-- DEFINIR (OU TROCAR) A SENHA DA PÁGINA DE RESULTADOS
-- Troque o texto entre aspas, selecione só estas linhas e clique em Run:
--
-- insert into dezembro_vermelho.config (id, senha_hash)
-- values (true, extensions.crypt('TROQUE-ESTA-SENHA', extensions.gen_salt('bf')))
-- on conflict (id) do update set senha_hash = excluded.senha_hash;
--
-- APAGAR AS RESPOSTAS DE TESTE (antes de começar a coleta de verdade):
--
-- truncate table dezembro_vermelho.respostas restart identity;
--
-- VER AS RESPOSTAS DIRETO NO BANCO (opcional):
--
-- select * from dezembro_vermelho.respostas order by criado_em desc;
-- =============================================================================

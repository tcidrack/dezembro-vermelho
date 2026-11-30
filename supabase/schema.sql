-- Quiz Dezembro Vermelho: estrutura do banco no Supabase.
-- Como usar: abra o projeto no Supabase > SQL Editor > New query, cole tudo e clique em Run.
-- Pode rodar mais de uma vez sem problema.

-- 1. Tabela com as respostas (anônimas: sem nome, e-mail, IP ou qualquer dado pessoal)
create table if not exists public.respostas_quiz (
  id         bigint generated always as identity primary key,
  criado_em  timestamptz not null default now(),
  respostas  text[]      not null,  -- ex.: {mito,verdade,mito,...}, na ordem das perguntas
  acertos    smallint    not null,  -- calculado pela API (api/responder.js), não pelo navegador
  constraint respostas_tamanho check (cardinality(respostas) = 10),
  constraint respostas_valores check (respostas <@ array['mito', 'verdade']::text[]),
  constraint acertos_faixa     check (acertos between 0 and 10)
);

-- 2. Segurança: RLS ligado e nenhuma policy. Com a chave pública (anon) ninguém lê nem grava.
--    Só a API do site, que usa a service_role key no servidor, acessa a tabela.
alter table public.respostas_quiz enable row level security;
revoke all on table public.respostas_quiz from anon, authenticated;

-- 3. Estatísticas agregadas para a página de resultados
create or replace function public.estatisticas_quiz()
returns json
language sql
stable
set search_path = public
as $$
  select json_build_object(
    'total', (select count(*) from respostas_quiz),
    'media', (select coalesce(round(avg(acertos)::numeric, 2), 0) from respostas_quiz),
    'por_pergunta', (
      select json_agg(json_build_object('indice', i, 'mito', mito, 'verdade', verdade) order by i)
      from (
        select g.i,
               count(*) filter (where r.respostas[g.i] = 'mito')    as mito,
               count(*) filter (where r.respostas[g.i] = 'verdade') as verdade
        from generate_series(1, 10) as g(i)
        left join respostas_quiz r on true
        group by g.i
      ) t
    ),
    'distribuicao', (
      select json_agg(json_build_object('acertos', n, 'quantidade', coalesce(d.qtd, 0)) order by n)
      from generate_series(0, 10) as n
      left join (select acertos, count(*) as qtd from respostas_quiz group by acertos) d
        on d.acertos = n
    )
  );
$$;

revoke execute on function public.estatisticas_quiz() from public, anon, authenticated;
grant execute on function public.estatisticas_quiz() to service_role;

-- Para apagar as respostas de teste antes de começar a coleta de verdade:
-- truncate table public.respostas_quiz restart identity;

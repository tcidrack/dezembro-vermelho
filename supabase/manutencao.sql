-- Quiz Dezembro Vermelho: consultas de manutenção
-- Rode UMA consulta por vez: selecione só as linhas dela e clique em Run.

-- 1) Conferir se a estrutura existe (as duas colunas devem vir preenchidas)
select to_regclass('dezembro_vermelho.respostas') as tabela,
       to_regprocedure('public.dv_estatisticas(text)') as funcao;

-- 2) Ver as respostas gravadas
select * from dezembro_vermelho.respostas order by criado_em desc;

-- 3) APAGAR TODAS as respostas (use só antes de começar a coleta de verdade)
-- Para rodar, tire os dois tracinhos do começo da linha abaixo.
-- truncate table dezembro_vermelho.respostas restart identity

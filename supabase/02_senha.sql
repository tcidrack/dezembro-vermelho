-- Quiz Dezembro Vermelho: senha da página de resultados (passo 2 de 2)
--
-- Troque TROQUE-ESTA-SENHA pela senha escolhida e clique em Run.
-- A senha é guardada como hash bcrypt. Para trocar depois, é só rodar de novo.
-- Dica: o SQL Editor guarda o histórico, então não use uma senha usada em outro lugar.

insert into dezembro_vermelho.config (id, senha_hash)
values (true, extensions.crypt('TROQUE-ESTA-SENHA', extensions.gen_salt('bf')))
on conflict (id) do update set senha_hash = excluded.senha_hash;

select 'senha definida' as status;

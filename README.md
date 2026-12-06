# Dezembro Vermelho: Mito ou Verdade?

**No ar:** https://dezembro-vermelho.vercel.app · Resultados: https://dezembro-vermelho.vercel.app/resultados · Apresentação: https://dezembro-vermelho.vercel.app/apresentacao

QR code para os panfletos: `qrcode.png` (1200px, para impressão) e `qrcode.svg` (vetorial).

Quiz rápido e anônimo sobre HIV, Aids e outras ISTs para a campanha **Dezembro Vermelho**.
São 10 afirmações, e para cada uma a pessoa escolhe **Mito** ou **Verdade**. No final aparecem a pontuação, a explicação de cada resposta e informações sobre prevenção, sintomas e testagem.

As respostas são salvas de forma **anônima** (sem nome, e-mail ou IP) no Supabase. A página `/resultados` mostra as porcentagens de acerto para a apresentação do trabalho e é protegida por senha.

## Estrutura

| Arquivo | O que é |
|---|---|
| `index.html` | O quiz |
| `resultados.html` | Painel de resultados, com senha |
| `apresentacao.html` | Os 8 slides da apresentação do projeto (setas para navegar, F para tela cheia, Ctrl+P salva em PDF). O slide de resultados carrega sozinho, sem senha, por `/api/apresentacao` |
| `fotos/` | Fotos do slide 7 da apresentação (veja `fotos/LEIA-ME.md`) |
| `slides/` | Gerador da versão PowerPoint da apresentação (não vai para o site) |
| `perguntas.js` | As 10 perguntas e o gabarito (usado pelo site e pela API) |
| `api/responder.js` | Salva uma participação (`POST /api/responder`) |
| `api/apresentacao.js` | Números agregados para o slide de resultados (`GET /api/apresentacao`), sem senha; usa `DV_SENHA_RESULTADOS` da Vercel |
| `api/resultados.js` | Devolve as estatísticas se a senha estiver certa (`POST /api/resultados`); a senha é conferida pelo banco |
| `supabase/01_schema.sql` | Schema isolado, tabelas, funções `dv_*`, permissões e o gabarito usado pelo banco |
| `supabase/02_senha.sql` | Define ou troca a senha da página de resultados |
| `supabase/manutencao.sql` | Consultas para conferir a estrutura, ver as respostas e apagar os testes |

## Como editar as perguntas

Edite o `perguntas.js`. Cada pergunta tem `texto`, `resposta` (`"mito"` ou `"verdade"`) e `explicacao`.
O gabarito também está em `supabase/01_schema.sql` (o banco calcula os acertos). Se mudar uma resposta, a ordem ou a quantidade de perguntas, atualize o SQL e rode-o de novo.
Evite mudar a ordem ou o sentido das perguntas depois que a coleta começar.

## Configuração

O quiz usa um projeto Supabase **compartilhado com outro sistema**, então ele fica isolado:

- as tabelas ficam no schema privado `dezembro_vermelho`, que não é exposto pela API;
- o site usa **só a chave pública** (anon/publishable) e só consegue executar duas funções:
  `dv_registrar_resposta` (salva uma participação e calcula os acertos no banco) e
  `dv_estatisticas` (devolve os números, se a senha estiver certa);
- a **service_role key não é usada** em lugar nenhum, e nenhuma tabela existente é alterada.

Passos:

1. **Supabase:** no SQL Editor, abra uma New query, cole o `supabase/01_schema.sql` inteiro (sem nada selecionado) e clique em Run. Deve aparecer "estrutura criada".
2. **Senha da página de resultados:** em outra query, rode o `supabase/02_senha.sql` com a senha escolhida. Ela fica guardada no banco como hash bcrypt. Para trocar, é só rodar de novo.

   Não coloque ponto e vírgula dentro de comentários nos arquivos SQL: o editor do Supabase corta o script nesses pontos e dá `syntax error at end of input`.
3. **Vercel:** cadastre as variáveis de ambiente (Settings → Environment Variables ou `npx vercel env add NOME`):
   - `SUPABASE_URL`: `https://vgfxjitdlhortgftjejv.supabase.co`
   - `SUPABASE_ANON_KEY`: Project Settings → API Keys → chave `anon` ou `publishable`
   - `DV_SENHA_RESULTADOS`: a mesma senha da página `/resultados` (usada só no servidor, para o slide de resultados da apresentação)

A participação é salva só na primeira vez que o quiz é completado em cada aparelho, para "Refazer" não inflar os números.

## Rodar localmente

```
npx vercel env pull .env.local   # uma vez, baixa as variáveis da Vercel
npm start
```

Abra http://localhost:3000 (quiz) e http://localhost:3000/resultados (painel).

## Publicação

O repositório está ligado à Vercel: cada push na branch `main` publica o site automaticamente.

Antes da coleta de verdade, apague as respostas de teste no SQL Editor do Supabase:

```sql
truncate table dezembro_vermelho.respostas restart identity;
```

Informações baseadas no Ministério da Saúde ([gov.br/aids](https://www.gov.br/aids)).

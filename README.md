# Dezembro Vermelho: Mito ou Verdade?

Quiz rápido e anônimo sobre HIV, Aids e outras ISTs para a campanha **Dezembro Vermelho**.
São 10 afirmações, e para cada uma a pessoa escolhe **Mito** ou **Verdade**. No final aparecem a pontuação, a explicação de cada resposta e informações sobre prevenção, sintomas e testagem.

As respostas são salvas de forma **anônima** (sem nome, e-mail ou IP) no Supabase. A página `/resultados` mostra as porcentagens de acerto para a apresentação do trabalho e é protegida por senha.

## Estrutura

| Arquivo | O que é |
|---|---|
| `index.html` | O quiz |
| `resultados.html` | Painel de resultados, com senha |
| `perguntas.js` | As 10 perguntas e o gabarito (usado pelo site e pela API) |
| `api/responder.js` | Salva uma participação (`POST /api/responder`) |
| `api/resultados.js` | Devolve as estatísticas se a senha estiver certa (`POST /api/resultados`) |
| `supabase/schema.sql` | Tabela, segurança (RLS) e função de estatísticas |

## Como editar as perguntas

Edite o `perguntas.js`. Cada pergunta tem `texto`, `resposta` (`"mito"` ou `"verdade"`) e `explicacao`.
Se mudar a quantidade de perguntas, ajuste também o número 10 em `supabase/schema.sql`.
Evite mudar a ordem ou o sentido das perguntas depois que a coleta começar.

## Configuração

1. **Supabase:** no SQL Editor do projeto, rode o conteúdo de `supabase/schema.sql`.
2. **Vercel:** cadastre as variáveis de ambiente (Settings → Environment Variables ou `npx vercel env add NOME`):
   - `SUPABASE_URL`: Project Settings → API → Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings → API Keys → `service_role` ou secret key (**nunca** coloque no código)
   - `RESULTADOS_SENHA`: a senha da página de resultados

A participação é salva só na primeira vez que o quiz é completado em cada aparelho, para "Refazer" não inflar os números.

## Rodar localmente

```
npx vercel env pull .env.local   # uma vez, baixa as variáveis da Vercel
npm run dev
```

Abra http://localhost:3000 (quiz) e http://localhost:3000/resultados (painel).

## Publicação

O repositório está ligado à Vercel: cada push na branch `main` publica o site automaticamente.

Antes da coleta de verdade, apague as respostas de teste no SQL Editor do Supabase:

```sql
truncate table public.respostas_quiz restart identity;
```

Informações baseadas no Ministério da Saúde ([gov.br/aids](https://www.gov.br/aids)).

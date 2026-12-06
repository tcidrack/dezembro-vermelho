# Apresentação · Informação que acolhe

`apresentacao-informacao-que-acolhe.pptx`: 8 slides em 16:9 com a identidade do quiz e dos panfletos.

1. Capa
2. Campo de estágio (Policlínica José Eloy / SAE)
3. Por que este tema (dados, mitos e vivência no estágio)
4. Qual a importância deste tema
5. Proposta de intervenção (objetivo, metas e ações)
6. Resultados do quiz (gráfico editável no PowerPoint)
7. Fotos da ação: clique no ícone dentro de cada moldura para inserir a foto
8. Obrigada! com o QR code do quiz

Cada slide tem anotações do apresentador com o que falar.

A mesma apresentação está no site, em https://dezembro-vermelho.vercel.app/apresentacao (arquivo `../apresentacao.html`). Lá os resultados aparecem ao vivo sem senha, e as fotos são escolhidas clicando nas molduras do slide 7.

## Atualizar os resultados do quiz

Na pasta `slides`, no PowerShell:

```powershell
npm install                         # só na primeira vez
$env:DV_SENHA="senha-da-pagina-de-resultados"; npm run gerar
```

Isso busca os números atuais em dezembro-vermelho.vercel.app, salva em `dados-quiz.json` (só números agregados e anônimos, sem a senha) e gera o .pptx de novo.
Sem a senha, `npm run gerar` usa os números já salvos em `dados-quiz.json`.

Atenção: gerar de novo substitui o .pptx. Se você já colocou as fotos, insira-as outra vez ou copie o slide 5 novo para a sua versão.

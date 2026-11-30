# Dezembro Vermelho: Mito ou Verdade?

Quiz rápido e anônimo sobre HIV, Aids e outras ISTs para a campanha **Dezembro Vermelho**.
São 10 afirmações, e para cada uma a pessoa escolhe **Mito** ou **Verdade**. No final aparecem a pontuação, a explicação de cada resposta e onde se testar e se cuidar pelo SUS.

O site é estático (um único `index.html`, sem dependências) e não coleta nenhum dado.

## Como editar as perguntas

Abra o `index.html` e procure o array `PERGUNTAS`, no começo do `<script>`. Cada pergunta tem:

- `texto`: a afirmação mostrada;
- `resposta`: `"mito"` ou `"verdade"`;
- `explicacao`: o texto que aparece na revisão final.

## Rodar localmente

```
npm run dev
```

Depois é só abrir http://localhost:3000 no navegador.

## Publicação

O repositório está ligado à Vercel. Cada push na branch `main` publica o site automaticamente.
Na Vercel: Framework Preset **Other**, sem comando de build e com o diretório raiz.

Informações baseadas no Ministério da Saúde ([gov.br/aids](https://www.gov.br/aids)).

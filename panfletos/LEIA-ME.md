# Panfletos · Dezembro Vermelho

Dois modelos, prontos para gráfica (colorido, com 3mm de sangria). O QR code leva a https://dezembro-vermelho.vercel.app.

| Modelo | Arquivo para a gráfica | Tamanho final (corte) | Arquivo com sangria | Sugestão de papel |
|---|---|---|---|---|
| Simples, frente e verso | `panfleto-a6.pdf` (pág. 1 = frente, pág. 2 = verso) | A6 · 105 × 148 mm | 111 × 154 mm | Couché fosco 150g a 250g |
| Dobrável em 3 partes | `panfleto-dobravel.pdf` (pág. 1 = lado de fora, pág. 2 = lado de dentro) | A4 deitado · 297 × 210 mm | 303 × 216 mm | Couché fosco 115g |

Pré-visualização sem abrir o PDF: os arquivos `preview-*.png`.

## O que dizer para a gráfica

- "Arquivo com **3mm de sangria** em cada lado, **sem marcas de corte**. Impressão 4x4 cores (frente e verso)."
- **A6:** frente e verso, virando pela borda maior.
- **Dobrável:** dobra em **carta** ("sanfona para dentro"), 3 painéis de 97 + 100 + 100mm.
  - Lado de fora, medindo do corte esquerdo: dobras a **97mm** e **197mm**.
  - Lado de dentro, medindo do corte esquerdo: dobras a **100mm** e **200mm**.
  - Fechado, a capa (Mito ou Verdade? + QR code) fica na frente. Ao abrir, aparece primeiro o "Você sabia?".
- Peça uma **prova** (uma unidade impressa) e **teste o QR code com o celular** antes de imprimir tudo.

## Como editar

Os textos estão em `panfleto-a6.html` e `panfleto-dobravel.html` (estilo comum em `base.css`).
Para gerar o PDF de novo depois de editar: abra o HTML no Google Chrome, aperte Ctrl+P e escolha
**Salvar como PDF**, **Margens: Nenhuma**, marque **Gráficos de plano de fundo** e deixe o tamanho do papel como está (o arquivo já define o tamanho certo).

Os endereços de Fortaleza são de novembro de 2026. Confira antes de imprimir em https://saude.fortaleza.ce.gov.br/inicio-inicio/134-hiv.

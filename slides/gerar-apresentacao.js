// Gera a apresentação "Informação que acolhe" (.pptx) com a identidade visual do quiz e dos panfletos.
//
// Uso:
//   npm install
//   npm run gerar                      -> usa os dados salvos em dados-quiz.json
//   DV_SENHA=... npm run gerar          -> busca os resultados atuais do quiz e atualiza dados-quiz.json
//   (PowerShell: $env:DV_SENHA="..."; npm run gerar)
//
// A senha nunca é gravada: só os números agregados e anônimos ficam em dados-quiz.json.

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const {
  FaHospital, FaHandHoldingHeart, FaUserShield, FaComments, FaQrcode, FaMobileAlt, FaClipboardCheck,
  FaUserFriends, FaBalanceScale, FaSeedling, FaMapMarkerAlt, FaUsers, FaHeartbeat, FaHandshake
} = require("react-icons/fa");

const AQUI = __dirname;
const SAIDA = path.join(AQUI, "apresentacao-informacao-que-acolhe.pptx");
const ARQ_DADOS = path.join(AQUI, "dados-quiz.json");
const URL_API = "https://dezembro-vermelho.vercel.app/api/resultados";
const QR = path.join(AQUI, "..", "qrcode.png");

// Mesma paleta de panfletos/base.css
const COR = {
  vinho: "4A0716", vinhoMedio: "7A0C22", vermelho: "C8102E", coral: "FF6B5B",
  rosa: "FFF1F2", rosaBorda: "F6CDD3", texto: "1F1A1C", textoSuave: "55494E", branco: "FFFFFF", laranja: "E8590C"
};

const THEME = {
  name: "Dezembro Vermelho",
  headFontFace: "Segoe UI Black",
  bodyFontFace: "Segoe UI",
  colors: {
    dk1: COR.texto, lt1: COR.branco, dk2: COR.vinho, lt2: COR.rosa,
    accent1: COR.vermelho, accent2: COR.coral, accent3: COR.vinhoMedio, accent4: COR.rosaBorda,
    accent5: COR.textoSuave, accent6: COR.laranja, hlink: COR.vermelho, folHlink: COR.vinhoMedio
  }
};

// Rótulos curtos das 10 perguntas de ../perguntas.js (mesma ordem)
const ROTULOS = [
  "HIV e aids são a mesma coisa",
  "Indetectável = intransmissível",
  "HIV passa por abraço ou talheres",
  "Mosquito transmite HIV",
  "Só testa quem tem sintomas",
  "Teste rápido gratuito no SUS",
  "Sífilis tem cura no SUS",
  "Após risco, só resta esperar",
  "PrEP previne o HIV",
  "Gestante pode ter bebê sem HIV"
];

const LACO = '<path fill-rule="evenodd" d="M50 8C28 8 24 36 35 56L10 124l19 7 21-55 21 55 19-7-25-68C76 36 72 8 50 8Zm0 16c11 0 11 17 5 27l-5 8-5-8c-6-10-6-27 5-27Z"/>';

// ---------- imagens ----------
async function png(svg) {
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
const fundoCampanha = () => png(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">
  <defs>
    <linearGradient id="g" x1="0.3" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#${COR.vinho}"/><stop offset="0.48" stop-color="#${COR.vinhoMedio}"/><stop offset="1" stop-color="#${COR.vermelho}"/>
    </linearGradient>
    <radialGradient id="r" cx="0.88" cy="0.04" r="0.5" gradientTransform="translate(0.88 0.04) scale(0.5625 1) translate(-0.88 -0.04)">
      <stop offset="0" stop-color="#${COR.coral}" stop-opacity="0.45"/><stop offset="0.84" stop-color="#${COR.coral}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#g)"/><rect width="1920" height="1080" fill="url(#r)"/>
</svg>`);
const laco = (cor, opacidade = 1) =>
  png(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" width="500" height="700"><g fill="${cor}" fill-opacity="${opacidade}">${LACO}</g></svg>`);
const icone = (Comp, cor) =>
  png(renderToStaticMarkup(React.createElement(Comp, { color: cor, size: 256 })));

// ---------- dados do quiz ----------
async function obterDados() {
  const senha = process.env.DV_SENHA;
  if (senha) {
    const r = await fetch(URL_API, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha })
    });
    if (r.status === 401) throw new Error("Senha incorreta para /api/resultados");
    if (!r.ok) throw new Error("A API de resultados respondeu " + r.status);
    const dados = await r.json();
    fs.writeFileSync(ARQ_DADOS, JSON.stringify(dados, null, 2) + "\n");
    console.log("Resultados atualizados:", dados.total, "participantes");
    return dados;
  }
  if (fs.existsSync(ARQ_DADOS)) return JSON.parse(fs.readFileSync(ARQ_DADOS, "utf8"));
  console.warn("Sem DV_SENHA e sem dados-quiz.json: o slide de resultados sai zerado.");
  return { total: 0, media: 0, perguntas: ROTULOS.map((t, i) => ({ numero: i + 1, pct_acerto: 0, resposta: "mito" })), atualizado_em: new Date().toISOString() };
}

const fmt = (n, casas = 1) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: casas });

// ---------- apresentação ----------
async function main() {
  const dados = await obterDados();
  const [FUNDO, LACO_BRANCO, LACO_MARCA, LACO_VERMELHO] = await Promise.all([
    fundoCampanha(), laco("#FFFFFF"), laco("#FFFFFF", 0.08), laco("#" + COR.vermelho)
  ]);
  const ic = {};
  for (const [nome, Comp, cor] of [
    ["hospital", FaHospital, "#FFFFFF"], ["acolhe", FaHandHoldingHeart, "#FFFFFF"], ["sigilo", FaUserShield, "#FFFFFF"],
    ["conversa", FaComments, "#FFFFFF"], ["qr", FaQrcode, "#FFFFFF"], ["celular", FaMobileAlt, "#FFFFFF"],
    ["avalia", FaClipboardCheck, "#FFFFFF"], ["pessoas", FaUserFriends, "#FFFFFF"], ["lei", FaBalanceScale, "#FFFFFF"],
    ["semente", FaSeedling, "#FFFFFF"], ["pino", FaMapMarkerAlt, "#FFFFFF"],
    ["social", FaUsers, "#FFFFFF"], ["saude", FaHeartbeat, "#FFFFFF"], ["respeito", FaHandshake, "#FFFFFF"]
  ]) ic[nome] = await icone(Comp, cor);

  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
  pres.title = "Informação que acolhe";
  pres.author = "Ester Santos da Silva Carneiro";
  pres.subject = "Projeto de intervenção · Supervisão de Estágio em Serviço Social II · UECE";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  const rodapeClaro = () => [
    { text: { text: "Informação que acolhe · Ester Santos", options: { x: 0.5, y: 5.22, w: 6, h: 0.25, fontSize: 9, color: C.accent5, margin: 0 } } }
  ];
  const tituloClaro = () => [
    { placeholder: { options: { name: "rotulo", type: "body", x: 0.5, y: 0.32, w: 9, h: 0.28, fontSize: 10, bold: true, color: C.accent1, charSpacing: 3, margin: 0, valign: "bottom" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.6, w: 9, h: 0.62, fontSize: 30, align: "left", color: C.text2, margin: 0, valign: "top" }, text: "" } }
  ];

  pres.defineSlideMaster({
    title: "Campanha - capa",
    background: { data: FUNDO },
    objects: [{ image: { data: LACO_MARCA, x: 6.55, y: 0.55, w: 4.3, h: 6.02 } }]
  });
  pres.defineSlideMaster({
    title: "Campanha - titulo",
    background: { data: FUNDO },
    objects: [
      { placeholder: { options: { name: "rotulo", type: "body", x: 0.5, y: 0.32, w: 9, h: 0.28, fontSize: 10, bold: true, color: C.accent2, charSpacing: 3, margin: 0, valign: "bottom" }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.6, w: 9, h: 0.62, fontSize: 30, align: "left", color: C.background1, margin: 0, valign: "top" }, text: "" } }
    ],
    slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 9, color: C.background1, align: "right" }
  });
  pres.defineSlideMaster({
    title: "Claro - titulo",
    background: { color: C.background1 },
    objects: [...tituloClaro(), ...rodapeClaro()],
    slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 9, color: C.accent5, align: "right" }
  });

  // Fotos: molduras rosa por baixo de espaços reservados de imagem
  const quadros = [
    { x: 0.5, y: 1.4, w: 4.55, h: 3.3 },
    { x: 5.25, y: 1.4, w: 4.25, h: 1.55 },
    { x: 5.25, y: 3.15, w: 2.025, h: 1.55 },
    { x: 7.475, y: 3.15, w: 2.025, h: 1.55 }
  ];
  pres.defineSlideMaster({
    title: "Claro - fotos",
    background: { color: C.background1 },
    objects: [
      ...tituloClaro(), ...rodapeClaro(),
      ...quadros.map((q) => ({ rect: { ...q, fill: { color: C.background2 }, line: { color: C.accent4, width: 1, dashType: "dash" } } })),
      ...quadros.map((q, i) => ({
        placeholder: { options: { name: "foto" + (i + 1), type: "image", ...q, color: C.accent3, fontSize: 12, align: "center", valign: "middle" }, text: "Clique no ícone para inserir uma foto" }
      })),
      { placeholder: { options: { name: "legenda", type: "body", x: 0.5, y: 4.82, w: 9, h: 0.3, fontSize: 11, italic: true, color: C.accent5, margin: 0 }, text: "" } }
    ],
    slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 9, color: C.accent5, align: "right" }
  });

  const caixa = (slide, nome, o) => slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: nome, rectRadius: 0.12, line: { type: "none" }, ...o });
  const sombra = () => ({ type: "outer", color: "4A0716", opacity: 0.18, blur: 8, offset: 2, angle: 90 });
  const circuloIcone = (slide, nome, img, x, y, d, cor) => {
    slide.addShape(pres.shapes.OVAL, { objectName: nome + " fundo", x, y, w: d, h: d, fill: { color: cor }, line: { type: "none" } });
    slide.addImage({ objectName: nome, data: img, x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, altText: "" });
  };

  // ===== 1. Capa =====
  pres.addSection({ title: "Abertura" });
  let s = pres.addSlide({ masterName: "Campanha - capa", sectionTitle: "Abertura" });
  s.addImage({ objectName: "Laço", data: LACO_BRANCO, x: 0.6, y: 0.55, w: 0.42, h: 0.59, altText: "Laço vermelho" });
  caixa(s, "Selo", { x: 1.2, y: 0.68, w: 3.3, h: 0.34, rectRadius: 0.17, fill: { color: C.background1, transparency: 88 }, line: { color: C.background1, transparency: 50, width: 0.75 } });
  s.addText("PROJETO DE INTERVENÇÃO", { objectName: "Selo texto", x: 1.2, y: 0.68, w: 3.3, h: 0.34, fontSize: 10, bold: true, charSpacing: 3, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
  s.addText([
    { text: "Informação", options: { breakLine: true } },
    { text: "que ", options: {} },
    { text: "acolhe", options: { color: C.accent2 } }
  ], { objectName: "Título", x: 0.6, y: 1.45, w: 7, h: 1.85, fontFace: THEME.headFontFace, fontSize: 50, color: C.background1, lineSpacingMultiple: 0.9, margin: 0, valign: "top", isTextBox: true });
  s.addText("Enfrentamento da desinformação e do estigma relacionados ao HIV/aids", { objectName: "Subtítulo", x: 0.6, y: 3.35, w: 6.2, h: 0.75, fontSize: 18, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  s.addText([
    { text: "Ester Santos da Silva Carneiro", options: { bold: true, breakLine: true } },
    { text: "Supervisão de Estágio em Serviço Social II · UECE · Fortaleza, 2026" }
  ], { objectName: "Autoria", x: 0.6, y: 4.5, w: 7, h: 0.6, fontSize: 12, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes("Apresentar o projeto de intervenção, o campo de estágio e o tema: desinformação e estigma relacionados ao HIV/aids.");

  // ===== 2. Campo de estágio =====
  pres.addSection({ title: "Contexto" });
  s = pres.addSlide({ masterName: "Claro - titulo", sectionTitle: "Contexto" });
  s.addText("CAMPO DE ESTÁGIO", { placeholder: "rotulo" });
  s.addText("Policlínica Dr. José Eloy da Costa Filho", { placeholder: "title" });
  caixa(s, "Cartão SAE", { x: 0.5, y: 1.45, w: 4.6, h: 3.5, fill: { color: C.text2 } });
  circuloIcone(s, "Ícone hospital", ic.hospital, 0.8, 1.72, 0.62, C.accent1);
  s.addText("O que é o SAE?", { objectName: "SAE título", x: 0.8, y: 2.5, w: 4.0, h: 0.45, fontFace: THEME.headFontFace, fontSize: 20, color: C.background1, margin: 0, isTextBox: true });
  s.addText("Serviço de Atendimento Especializado da rede SUS, na Policlínica em Fortaleza-CE. Acompanha pessoas vivendo com HIV/aids, outras ISTs e hepatites virais.", { objectName: "SAE texto", x: 0.8, y: 3.0, w: 4.0, h: 1.7, fontSize: 14, color: C.background1, margin: 0, valign: "top", isTextBox: true });

  const pilares = [
    ["Integral e gratuito", "Atendimento completo pelo SUS, do diagnóstico ao tratamento.", ic.acolhe],
    ["Sigiloso", "O sigilo sobre a condição é um direito garantido em lei.", ic.sigilo],
    ["Supervisão", "Michelle André da Silva (CRESS 5239) e Jane Meyre Silva Costa (CRESS 3732)", ic.pessoas]
  ];
  pilares.forEach(([titulo, texto, img], i) => {
    const y = 1.45 + i * 1.2;
    circuloIcone(s, "Ícone " + titulo, img, 5.45, y + 0.05, 0.55, C.accent1);
    s.addText(titulo, { objectName: titulo + " título", x: 6.2, y, w: 3.3, h: 0.35, fontSize: 15, bold: true, color: C.text2, margin: 0, isTextBox: true });
    s.addText(texto, { objectName: titulo + " texto", x: 6.2, y: y + 0.36, w: 3.3, h: 0.72, fontSize: 12, color: C.accent5, margin: 0, valign: "top", isTextBox: true });
  });
  s.addNotes("Estágios Supervisionados I e II realizados no SAE em HIV/aids de policlínicas. Campo atual: Policlínica José Eloy.");

  // ===== 3. Por que este tema =====
  s = pres.addSlide({ masterName: "Claro - titulo", sectionTitle: "Contexto" });
  s.addText("Por que este tema", { placeholder: "title" });
  s.addText([
    { text: "Mesmo com tratamento gratuito no SUS, o HIV/aids ainda é cercado de mitos. A desinformação alimenta o estigma, que " },
    { text: "afasta as pessoas do cuidado e dos seus direitos.", options: { bold: true, color: C.accent1 } }
  ], { objectName: "Texto de abertura", x: 0.5, y: 1.3, w: 9, h: 0.6, fontSize: 16, color: C.text2, margin: 0, valign: "top", lineSpacingMultiple: 1.05, isTextBox: true });
  const numeros = [
    ["1.679.622", "pessoas vivendo com HIV ou aids registradas no Brasil (1980 a set/2025)"],
    ["50.367", "delas no Ceará"],
    ["64,1%", "das pessoas vivendo com HIV já sofreram discriminação, inclusive na saúde"]
  ];
  numeros.forEach(([n, t], i) => {
    const x = 0.5 + i * 3.1;
    caixa(s, "Dado " + (i + 1), { x, y: 1.98, w: 2.8, h: 1.2, fill: { color: C.background2 } });
    s.addText(n, { objectName: "Dado " + (i + 1) + " número", x: x + 0.25, y: 2.08, w: 2.3, h: 0.48, fontFace: THEME.headFontFace, fontSize: 26, color: C.accent1, margin: 0, isTextBox: true });
    s.addText(t, { objectName: "Dado " + (i + 1) + " texto", x: x + 0.25, y: 2.57, w: 2.35, h: 0.56, fontSize: 11, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  });
  s.addText("Fontes: Boletim Epidemiológico HIV e Aids 2025 (Ministério da Saúde); Índice de Estigma (UNAIDS, 2019)", { objectName: "Fontes", x: 0.5, y: 3.24, w: 9, h: 0.22, fontSize: 8, italic: true, color: C.accent5, margin: 0, isTextBox: true });
  caixa(s, "Cartão desinformação", { x: 0.5, y: 3.55, w: 4.4, h: 1.25, fill: { color: C.text2 } });
  circuloIcone(s, "Ícone conversa", ic.conversa, 0.75, 3.72, 0.44, C.accent1);
  s.addText("Mitos alimentam o preconceito", { objectName: "Desinformação título", x: 1.35, y: 3.72, w: 3.35, h: 0.44, fontSize: 14, bold: true, color: C.background1, margin: 0, valign: "middle", isTextBox: true });
  s.addText("“Pega no abraço”, “é de um grupo só”: a desinformação circula rápido nas redes e vira discriminação.", { objectName: "Desinformação texto", x: 0.75, y: 4.24, w: 3.95, h: 0.5, fontSize: 11, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  caixa(s, "Cartão vivência", { x: 5.1, y: 3.55, w: 4.4, h: 1.25, fill: { color: C.background2 } });
  circuloIcone(s, "Ícone vivência", ic.semente, 5.35, 3.72, 0.44, C.accent1);
  s.addText("Vivência no estágio", { objectName: "Vivência título", x: 5.95, y: 3.72, w: 3.35, h: 0.44, fontSize: 14, bold: true, color: C.text2, margin: 0, valign: "middle", isTextBox: true });
  s.addText("Nos estágios I e II no SAE, vi no dia a dia como a desinformação e o estigma afastam as pessoas dos serviços e dos direitos.", { objectName: "Vivência texto", x: 5.35, y: 4.24, w: 3.95, h: 0.5, fontSize: 11, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes("A escolha do tema vem da vivência nos estágios I e II no SAE: no dia a dia dos atendimentos, a desinformação e o estigma atravessam o acesso aos serviços e a garantia de direitos. Estigma (Goffman, 1988); discriminação (Parker e Aggleton, 2001); infodemia (OPAS, 2020).");

  // ===== 4. Importância do tema =====
  s = pres.addSlide({ masterName: "Claro - titulo", sectionTitle: "Contexto" });
  s.addText("Qual a importância deste tema", { placeholder: "title" });
  const importancia = [
    ["Saúde e informação são direitos", "A Constituição de 1988 e a Lei 8.080/1990 garantem a saúde como direito de todos. Ter informação qualificada, em linguagem simples e de fontes oficiais, faz parte desse direito e dá autonomia para cuidar da própria saúde.", ic.lei, true],
    ["Mais que uma questão biomédica", "O HIV/aids também é expressão da questão social. O estigma se soma a preconceitos de sexualidade, gênero, raça e classe (Parker e Aggleton, 2001), e a vulnerabilidade é individual, social e programática (Ayres et al., 2003).", ic.social, false],
    ["Tratar e prevenir funciona", "O SUS oferece o tratamento de graça desde 1996 (Lei 9.313/1996). Quem se trata e mantém a carga viral indetectável não transmite o HIV pelo sexo: Indetectável = Intransmissível. A prevenção combinada reúne camisinha, testagem, PrEP e PEP.", ic.saude, false],
    ["Respeito é lei", "Discriminar pessoas vivendo com HIV é crime (Lei 12.984/2014), e o sigilo do diagnóstico é garantido (Lei 14.289/2022). O Código de Ética do Serviço Social defende os direitos humanos e a eliminação de todas as formas de preconceito.", ic.respeito, true]
  ];
  importancia.forEach(([titulo, texto, img, escuro], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.32 + Math.floor(i / 2) * 1.88;
    caixa(s, "Cartão " + titulo, { x, y, w: 4.4, h: 1.78, fill: { color: escuro ? C.text2 : C.background2 } });
    circuloIcone(s, "Ícone " + titulo, img, x + 0.25, y + 0.16, 0.42, C.accent1);
    s.addText(titulo, { objectName: titulo + " título", x: x + 0.8, y: y + 0.16, w: 3.4, h: 0.42, fontSize: 14, bold: true, color: escuro ? C.background1 : C.text2, margin: 0, valign: "middle", isTextBox: true });
    s.addText(texto, { objectName: titulo + " texto", x: x + 0.25, y: y + 0.66, w: 3.95, h: 1.02, fontSize: 11, color: escuro ? C.background1 : C.text1, margin: 0, valign: "top", isTextBox: true });
  });
  s.addNotes("Direito: saúde e informação garantidas pela CF/88 e pela Lei 8.080/1990. Questão social: o HIV/aids não é só biomédico; envolve vulnerabilidades individuais, sociais e programáticas (Ayres et al., 2003). Tratamento: TARV gratuita pelo SUS (Lei 9.313/1996); com carga viral indetectável não há transmissão sexual (I = I); prevenção combinada. Respeito: Lei 12.984/2014 e Lei 14.289/2022; Código de Ética do/a Assistente Social (CFESS, 2012) e Parâmetros para a atuação na saúde (CFESS, 2010).");

  // ===== 5. Proposta =====
  pres.addSection({ title: "Proposta" });
  s = pres.addSlide({ masterName: "Claro - titulo", sectionTitle: "Proposta" });
  s.addText("PROPOSTA DE INTERVENÇÃO", { placeholder: "rotulo" });
  s.addText("Ações educativas que acolhem", { placeholder: "title" });
  s.addText([
    { text: "Objetivo: ", options: { bold: true, color: C.accent1 } },
    { text: "levar informação qualificada sobre transmissão, prevenção e tratamento, refletir sobre o preconceito e divulgar os direitos das pessoas vivendo com HIV/aids." }
  ], { objectName: "Objetivo", x: 0.5, y: 1.3, w: 9, h: 0.58, fontSize: 15, color: C.text2, margin: 0, valign: "top", isTextBox: true });
  const metas = [["3", "ações educativas, com 30 participantes ou mais"], ["70%", "reconhecem que discriminar viola direitos"], ["50", "materiais informativos distribuídos"]];
  metas.forEach(([n, t], i) => {
    const y = 2.15 + i * 0.97;
    caixa(s, "Meta " + (i + 1), { x: 0.5, y, w: 4.2, h: 0.82, fill: { color: C.background2 } });
    s.addText(n, { objectName: "Meta " + (i + 1) + " número", x: 0.7, y, w: 1.05, h: 0.82, fontFace: THEME.headFontFace, fontSize: 26, color: C.accent1, margin: 0, valign: "middle", isTextBox: true });
    s.addText(t, { objectName: "Meta " + (i + 1) + " texto", x: 1.8, y, w: 2.75, h: 0.82, fontSize: 12, color: C.text1, margin: 0, valign: "middle", isTextBox: true });
  });
  s.addText("METAS", { objectName: "Metas rótulo", x: 0.5, y: 1.92, w: 2, h: 0.2, fontSize: 9, bold: true, charSpacing: 3, color: C.accent5, margin: 0, isTextBox: true });
  s.addText("COMO", { objectName: "Como rótulo", x: 5.1, y: 1.92, w: 2, h: 0.2, fontSize: 9, bold: true, charSpacing: 3, color: C.accent5, margin: 0, isTextBox: true });
  const acoes = [
    ["Sala de espera", "Dinâmica “Mito ou Verdade?”", ic.conversa],
    ["Panfletos", "Com QR code para o site", ic.qr],
    ["Quiz online", "Anônimo, sem dados pessoais", ic.celular],
    ["Avaliação", "Ficha anônima de opinião", ic.avalia]
  ];
  acoes.forEach(([t, d, img], i) => {
    const x = 5.1 + (i % 2) * 2.25, y = 2.15 + Math.floor(i / 2) * 1.46;
    caixa(s, "Ação " + t, { x, y, w: 2.05, h: 1.3, fill: { color: C.text2 } });
    circuloIcone(s, "Ícone " + t, img, x + 0.18, y + 0.16, 0.44, C.accent1);
    s.addText(t, { objectName: t + " título", x: x + 0.18, y: y + 0.66, w: 1.75, h: 0.27, fontSize: 13, bold: true, color: C.background1, margin: 0, isTextBox: true });
    s.addText(d, { objectName: t + " texto", x: x + 0.18, y: y + 0.93, w: 1.8, h: 0.33, fontSize: 9.5, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  });
  s.addNotes("Etapas: pactuação com a supervisão; materiais com base em fontes oficiais; sala de espera (20 a 30 min); panfletos impressos e com QR code; site com quiz (LGPD: sem nome nem telefone); avaliação e relatório final. Público: usuários e acompanhantes da Policlínica, participação voluntária, sem perguntar sobre condição sorológica.");

  // ===== 6. Resultados =====
  pres.addSection({ title: "Resultados" });
  s = pres.addSlide({ masterName: "Campanha - titulo", sectionTitle: "Resultados" });
  s.addText("RESULTADOS DO QUIZ", { placeholder: "rotulo" });
  s.addText("O que o público sabe sobre HIV", { placeholder: "title" });
  const pergs = [...dados.perguntas].sort((a, b) => b.pct_acerto - a.pct_acerto); // gráfico de barras desenha de baixo para cima
  const taxaGeral = dados.perguntas.length ? dados.perguntas.reduce((t, p) => t + p.pct_acerto, 0) / dados.perguntas.length : 0;
  const pior = pergs[pergs.length - 1];
  caixa(s, "Cartão gráfico", { x: 0.5, y: 1.4, w: 5.9, h: 3.65, fill: { color: C.background1 }, shadow: sombra() });
  s.addText("% de acerto por afirmação", { objectName: "Gráfico título", x: 0.7, y: 1.5, w: 5.5, h: 0.3, fontSize: 12, bold: true, color: C.text1, margin: 0, isTextBox: true });
  s.addChart(pres.charts.BAR, [{ name: "% de acerto", labels: pergs.map((p) => ROTULOS[p.numero - 1]), values: pergs.map((p) => p.pct_acerto) }], {
    objectName: "Gráfico acerto por pergunta",
    x: 0.6, y: 1.8, w: 5.7, h: 3.2, barDir: "bar",
    chartColors: [COR.vermelho], barGapWidthPct: 45,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', dataLabelFontSize: 9, dataLabelColor: C.text1, dataLabelFontFace: "+mn-lt",
    catAxisLabelFontSize: 9, catAxisLabelColor: C.text1, catAxisLabelFontFace: "+mn-lt", catAxisLineShow: false,
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 110, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showLegend: false, showTitle: false
  });
  const kpis = [
    ["PARTICIPANTES", fmt(dados.total, 0), "pessoas responderam"],
    ["MÉDIA", fmt(dados.media) + " /10", "acertos por pessoa"],
    ["ACERTO GERAL", fmt(taxaGeral) + "%", "de respostas certas"],
    ["MAIS DESINFORMAÇÃO", fmt(pior.pct_acerto) + "%", "acertaram “" + ROTULOS[pior.numero - 1] + "”"]
  ];
  kpis.forEach(([r, v, d], i) => {
    const x = 6.6 + (i % 2) * 1.5, y = 1.4 + Math.floor(i / 2) * 1.86;
    caixa(s, "KPI " + r, { x, y, w: 1.4, h: 1.74, fill: { color: i === 3 ? C.background2 : C.background1 }, shadow: sombra() });
    s.addText(r, { objectName: "KPI " + r + " rótulo", x: x + 0.12, y: y + 0.14, w: 1.2, h: 0.34, fontSize: 8, bold: true, color: C.accent5, margin: 0, valign: "top", isTextBox: true });
    s.addText(v, { objectName: "KPI " + r + " valor", x: x + 0.12, y: y + 0.5, w: 1.2, h: 0.48, fontFace: THEME.headFontFace, fontSize: v.length > 6 ? 18 : 22, color: i === 3 ? C.accent1 : C.text2, margin: 0, isTextBox: true, fit: "shrink" });
    s.addText(d, { objectName: "KPI " + r + " detalhe", x: x + 0.12, y: y + 1.0, w: 1.2, h: 0.66, fontSize: 9, color: C.accent5, margin: 0, valign: "top", isTextBox: true });
  });
  const quando = new Date(dados.atualizado_em).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" });
  s.addText(`Respostas anônimas em dezembro-vermelho.vercel.app · dados de ${quando}`, { objectName: "Fonte dos dados", x: 0.5, y: 5.17, w: 7.5, h: 0.3, fontSize: 9, color: C.background1, margin: 0, isTextBox: true });
  s.addNotes(`Total de ${dados.total} participantes, média de ${fmt(dados.media)} acertos em 10. Afirmação com mais desinformação: "${ROTULOS[pior.numero - 1]}" (${fmt(pior.pct_acerto)}% de acerto). Meta 2 do projeto: 70% de compreensão.`);

  // ===== 7. Fotos =====
  s = pres.addSlide({ masterName: "Claro - fotos", sectionTitle: "Resultados" });
  s.addText("A AÇÃO NA POLICLÍNICA", { placeholder: "rotulo" });
  s.addText("Sala de espera educativa", { placeholder: "title" });
  s.addText("Policlínica Dr. José Eloy · Dezembro Vermelho 2026", { placeholder: "legenda" });
  s.addNotes("Inserir as fotos da ação: clique no ícone de imagem dentro de cada moldura. Evitar fotos em que pacientes possam ser identificados sem autorização.");

  // ===== 8. Obrigada =====
  pres.addSection({ title: "Encerramento" });
  s = pres.addSlide({ masterName: "Campanha - capa", sectionTitle: "Encerramento" });
  s.addImage({ objectName: "Laço", data: LACO_BRANCO, x: 0.6, y: 0.85, w: 0.5, h: 0.7, altText: "Laço vermelho" });
  s.addText("Obrigada!", { objectName: "Título", x: 0.6, y: 1.75, w: 5.6, h: 1.1, fontFace: THEME.headFontFace, fontSize: 54, color: C.background1, margin: 0, isTextBox: true });
  s.addText("Informação que acolhe também previne, cuida e garante direitos.", { objectName: "Frase", x: 0.6, y: 2.9, w: 5.2, h: 0.75, fontSize: 18, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  s.addText([
    { text: "Ester Santos da Silva Carneiro", options: { bold: true, breakLine: true } },
    { text: "Serviço Social · UECE · Site e quiz por Thalison Cidrack" }
  ], { objectName: "Créditos", x: 0.6, y: 4.5, w: 5.5, h: 0.6, fontSize: 12, color: C.background1, margin: 0, valign: "top", isTextBox: true });
  caixa(s, "Quadro QR", { x: 6.7, y: 1.05, w: 2.6, h: 2.6, rectRadius: 0.18, fill: { color: C.background1 }, shadow: { type: "outer", color: "000000", opacity: 0.3, blur: 10, offset: 3, angle: 90 } });
  s.addImage({ objectName: "QR code do quiz", path: QR, x: 6.85, y: 1.2, w: 2.3, h: 2.3, altText: "QR code para dezembro-vermelho.vercel.app" });
  s.addText([
    { text: "Faça o quiz", options: { bold: true, fontSize: 15, breakLine: true } },
    { text: "dezembro-vermelho.vercel.app", options: { fontSize: 11 } }
  ], { objectName: "Chamada quiz", x: 6.4, y: 3.8, w: 3.2, h: 0.65, color: C.background1, align: "center", margin: 0, valign: "top", isTextBox: true });
  s.addNotes("Agradecer à supervisão de campo e acadêmica, à equipe da Policlínica e aos participantes. Convidar a responder o quiz pelo QR code.");

  await pres.writeFile({ fileName: SAIDA });
  const { applyTheme } = require(process.env.PPTX_SKILL_APPLY_THEME || "./apply_theme.js");
  await applyTheme(SAIDA, THEME);
  await marcarEspacosDeFoto(SAIDA);
  console.log("Gerado:", SAIDA);
}

// O pptxgenjs 3.12 grava os espaços reservados de imagem sem type="pic", e o PowerPoint
// os trataria como caixas de texto. Aqui marcamos os do layout de fotos e dos slides que o usam.
async function marcarEspacosDeFoto(arquivo) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(arquivo));
  const PROMPT = "Clique no ícone para inserir uma foto";
  const marcar = (xml, idxs) => xml.replace(/<p:ph\s+idx="(\d+)"/g, (m, idx) => (idxs.has(idx) ? `<p:ph type="pic" idx="${idx}"` : m));
  for (const nome of Object.keys(zip.files).filter((n) => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(n))) {
    const xml = await zip.file(nome).async("string");
    if (!xml.includes(PROMPT)) continue;
    const idxs = new Set();
    for (const sp of xml.match(/<p:sp>[\s\S]*?<\/p:sp>/g) || []) {
      const m = sp.match(/<p:ph\s+idx="(\d+)"/);
      if (m && sp.includes(PROMPT)) idxs.add(m[1]);
    }
    zip.file(nome, marcar(xml, idxs));
    const layout = nome.split("/").pop();
    for (const rel of Object.keys(zip.files).filter((n) => /^ppt\/slides\/_rels\/slide\d+\.xml\.rels$/.test(n))) {
      if (!(await zip.file(rel).async("string")).includes("slideLayouts/" + layout + '"')) continue;
      const slide = rel.replace("_rels/", "").replace(".rels", "");
      zip.file(slide, marcar(await zip.file(slide).async("string"), idxs));
    }
  }
  // Sem entradas de pasta no ZIP (atrapalham abrir pelo OneDrive/SharePoint)
  for (const n of Object.keys(zip.files)) if (zip.files[n].dir) delete zip.files[n];
  fs.writeFileSync(arquivo, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

main().catch((e) => { console.error(e.message); process.exit(1); });

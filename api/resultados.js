// POST /api/resultados  { "senha": "..." }
// Devolve as estatísticas agregadas para a página de resultados (resultados.html).

import { createHash, timingSafeEqual } from "node:crypto";
import { PERGUNTAS } from "../perguntas.js";
import { supabase, lerCorpo } from "./_supabase.js";

function senhaCorreta(recebida) {
  const esperada = process.env.RESULTADOS_SENHA;
  if (!esperada || typeof recebida !== "string") return false;
  // Compara os hashes para ter o mesmo tamanho e tempo constante
  const a = createHash("sha256").update(recebida).digest();
  const b = createHash("sha256").update(esperada).digest();
  return timingSafeEqual(a, b);
}

const pct = (parte, total) => (total ? Math.round((parte / total) * 1000) / 10 : 0);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Método não permitido" });
  }

  if (!senhaCorreta(lerCorpo(req)?.senha)) {
    return res.status(401).json({ erro: "Senha incorreta" });
  }

  try {
    const resposta = await supabase("rpc/estatisticas_quiz", {});
    const dados = await resposta.json();
    const total = Number(dados.total) || 0;

    const perguntas = PERGUNTAS.map((p, i) => {
      const linha = (dados.por_pergunta || []).find((l) => l.indice === i + 1) || {};
      const mito = Number(linha.mito) || 0;
      const verdade = Number(linha.verdade) || 0;
      const certas = p.resposta === "mito" ? mito : verdade;
      return {
        numero: i + 1,
        texto: p.texto,
        resposta: p.resposta,
        mito,
        verdade,
        pct_mito: pct(mito, total),
        pct_verdade: pct(verdade, total),
        pct_acerto: pct(certas, total)
      };
    });

    return res.status(200).json({
      total,
      media: Number(dados.media) || 0,
      perguntas,
      distribuicao: (dados.distribuicao || []).map((d) => ({
        acertos: Number(d.acertos),
        quantidade: Number(d.quantidade) || 0
      })),
      atualizado_em: new Date().toISOString()
    });
  } catch (erro) {
    console.error("Falha ao buscar estatísticas:", erro.message);
    return res.status(500).json({ erro: "Não foi possível carregar os resultados" });
  }
}

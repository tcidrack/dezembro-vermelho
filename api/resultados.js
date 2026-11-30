// POST /api/resultados  { "senha": "..." }
// Devolve as estatísticas agregadas para a página de resultados (resultados.html).
// A senha é conferida pelo banco (função dv_estatisticas), não fica na Vercel.

import { PERGUNTAS } from "../perguntas.js";
import { rpc, lerCorpo } from "./_supabase.js";

const pct = (parte, total) => (total ? Math.round((parte / total) * 1000) / 10 : 0);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Método não permitido" });
  }

  const senha = lerCorpo(req)?.senha;
  if (typeof senha !== "string" || !senha || senha.length > 200) {
    return res.status(401).json({ erro: "Senha incorreta" });
  }

  try {
    const r = await rpc("dv_estatisticas", { p_senha: senha });
    if (!r.ok) {
      if (r.dados?.message === "senha_incorreta" || r.dados?.code === "28P01") {
        return res.status(401).json({ erro: "Senha incorreta" });
      }
      console.error("Supabase recusou as estatísticas:", r.status, JSON.stringify(r.dados));
      return res.status(500).json({ erro: "Não foi possível carregar os resultados" });
    }

    const dados = r.dados || {};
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

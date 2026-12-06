// Monta as estatísticas agregadas do quiz a partir da função dv_estatisticas do banco.
// Usado por /api/resultados (senha digitada) e /api/apresentacao (senha da Vercel).

import { PERGUNTAS } from "../perguntas.js";
import { rpc } from "./_supabase.js";

const pct = (parte, total) => (total ? Math.round((parte / total) * 1000) / 10 : 0);

// Devolve { status: 200, dados } | { status: 401 } | { status: 500 }
export async function buscarEstatisticas(senha) {
  const r = await rpc("dv_estatisticas", { p_senha: senha });
  if (!r.ok) {
    if (r.dados?.message === "senha_incorreta" || r.dados?.code === "28P01") return { status: 401 };
    console.error("Supabase recusou as estatísticas:", r.status, JSON.stringify(r.dados));
    return { status: 500 };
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

  return {
    status: 200,
    dados: {
      total,
      media: Number(dados.media) || 0,
      perguntas,
      distribuicao: (dados.distribuicao || []).map((d) => ({
        acertos: Number(d.acertos),
        quantidade: Number(d.quantidade) || 0
      })),
      atualizado_em: new Date().toISOString()
    }
  };
}

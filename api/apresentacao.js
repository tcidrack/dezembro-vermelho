// GET /api/apresentacao
// Devolve as estatísticas agregadas e anônimas do quiz para o slide de resultados de
// apresentacao.html, sem pedir senha a quem assiste.
// A senha da página de resultados fica só na variável de ambiente DV_SENHA_RESULTADOS da Vercel.

import { buscarEstatisticas } from "./_estatisticas.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store"); // sempre direto do banco: o slide atualiza a cada 10 s
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ erro: "Método não permitido" });
  }

  const senha = process.env.DV_SENHA_RESULTADOS;
  if (!senha) {
    console.error("DV_SENHA_RESULTADOS não configurada na Vercel");
    return res.status(503).json({ erro: "Resultados indisponíveis" });
  }

  try {
    const r = await buscarEstatisticas(senha);
    if (r.status !== 200) {
      if (r.status === 401) console.error("DV_SENHA_RESULTADOS não confere com a senha do banco");
      return res.status(503).json({ erro: "Resultados indisponíveis" });
    }
    const { total, media, perguntas, atualizado_em } = r.dados;
    return res.status(200).json({
      total,
      media,
      perguntas: perguntas.map(({ numero, resposta, pct_acerto }) => ({ numero, resposta, pct_acerto })),
      atualizado_em
    });
  } catch (erro) {
    console.error("Falha ao buscar estatísticas:", erro.message);
    return res.status(503).json({ erro: "Resultados indisponíveis" });
  }
}

// POST /api/resultados  { "senha": "..." }
// Devolve as estatísticas agregadas para a página de resultados (resultados.html).
// A senha é conferida pelo banco (função dv_estatisticas), não fica na Vercel.

import { lerCorpo } from "./_supabase.js";
import { buscarEstatisticas } from "./_estatisticas.js";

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
    const r = await buscarEstatisticas(senha);
    if (r.status === 401) return res.status(401).json({ erro: "Senha incorreta" });
    if (r.status !== 200) return res.status(500).json({ erro: "Não foi possível carregar os resultados" });
    return res.status(200).json(r.dados);
  } catch (erro) {
    console.error("Falha ao buscar estatísticas:", erro.message);
    return res.status(500).json({ erro: "Não foi possível carregar os resultados" });
  }
}

// POST /api/responder  { "respostas": ["mito", "verdade", ...] }
// Salva uma participação anônima. Os acertos são calculados pelo próprio banco
// (função dv_registrar_resposta), para ninguém conseguir gravar uma nota inventada.

import { PERGUNTAS } from "../perguntas.js";
import { rpc, lerCorpo } from "./_supabase.js";

const VALORES = new Set(["mito", "verdade"]);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Método não permitido" });
  }

  const respostas = lerCorpo(req)?.respostas;
  const valido =
    Array.isArray(respostas) &&
    respostas.length === PERGUNTAS.length &&
    respostas.every((r) => VALORES.has(r));
  if (!valido) {
    return res.status(400).json({ erro: "Respostas inválidas" });
  }

  try {
    const r = await rpc("dv_registrar_resposta", { p_respostas: respostas });
    if (!r.ok) {
      console.error("Supabase recusou a resposta:", r.status, JSON.stringify(r.dados));
      return res.status(500).json({ erro: "Não foi possível salvar" });
    }
    return res.status(201).json({ ok: true });
  } catch (erro) {
    console.error("Falha ao salvar resposta:", erro.message);
    return res.status(500).json({ erro: "Não foi possível salvar" });
  }
}

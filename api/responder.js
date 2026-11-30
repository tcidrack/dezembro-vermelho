// POST /api/responder  { "respostas": ["mito", "verdade", ...] }
// Salva uma participação anônima. Os acertos são calculados aqui, com o gabarito
// de perguntas.js, para ninguém conseguir gravar uma nota inventada.

import { PERGUNTAS } from "../perguntas.js";
import { supabase, lerCorpo } from "./_supabase.js";

const VALORES = new Set(["mito", "verdade"]);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Método não permitido" });
  }

  const corpo = lerCorpo(req);
  const respostas = corpo?.respostas;
  const valido =
    Array.isArray(respostas) &&
    respostas.length === PERGUNTAS.length &&
    respostas.every((r) => VALORES.has(r));
  if (!valido) {
    return res.status(400).json({ erro: "Respostas inválidas" });
  }

  const acertos = respostas.filter((r, i) => r === PERGUNTAS[i].resposta).length;

  try {
    await supabase("respostas_quiz", { respostas, acertos }, { Prefer: "return=minimal" });
    return res.status(201).json({ ok: true });
  } catch (erro) {
    console.error("Falha ao salvar resposta:", erro.message);
    return res.status(500).json({ erro: "Não foi possível salvar" });
  }
}

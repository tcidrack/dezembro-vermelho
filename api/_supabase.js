// Chamadas às funções do quiz no Supabase, pela REST API e sem dependências.
// Arquivos que começam com "_" dentro de api/ não viram rota na Vercel.
//
// O quiz usa SÓ a chave pública (anon/publishable). Ela consegue apenas executar
// as funções dv_registrar_resposta e dv_estatisticas (veja supabase/01_schema.sql).
// Nunca coloque a service_role key aqui: o banco é compartilhado com outro sistema.

function config() {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_ANON_KEY;
  if (!url || !chave) {
    throw new Error("SUPABASE_URL ou SUPABASE_ANON_KEY não configuradas");
  }
  const headers = { apikey: chave, "Content-Type": "application/json" };
  // Chaves antigas (JWT, começam com "eyJ") também vão no Authorization.
  // As chaves novas (sb_publishable_...) vão só no apikey.
  if (chave.startsWith("eyJ")) headers.Authorization = `Bearer ${chave}`;
  return { base: url.replace(/\/+$/, "") + "/rest/v1", headers };
}

// Executa uma função (RPC). Devolve { ok, status, dados } sem lançar erro de HTTP.
export async function rpc(nome, parametros) {
  const { base, headers } = config();
  const resposta = await fetch(`${base}/rpc/${nome}`, {
    method: "POST",
    headers,
    body: JSON.stringify(parametros ?? {})
  });
  const texto = await resposta.text();
  let dados = null;
  try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
  return { ok: resposta.ok, status: resposta.status, dados };
}

export function lerCorpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

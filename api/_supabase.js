// Acesso ao Supabase pela REST API, sem dependências.
// Arquivos que começam com "_" dentro de api/ não viram rota na Vercel.

function config() {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) {
    throw new Error("SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas");
  }
  const headers = { apikey: chave, "Content-Type": "application/json" };
  // Chaves antigas (JWT, começam com "eyJ") também vão no Authorization.
  // As chaves novas (sb_secret_...) vão só no apikey.
  if (chave.startsWith("eyJ")) headers.Authorization = `Bearer ${chave}`;
  return { base: url.replace(/\/+$/, "") + "/rest/v1", headers };
}

export async function supabase(caminho, corpo, extraHeaders = {}) {
  const { base, headers } = config();
  const resposta = await fetch(`${base}/${caminho}`, {
    method: "POST",
    headers: { ...headers, ...extraHeaders },
    body: JSON.stringify(corpo ?? {})
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text().catch(() => "");
    throw new Error(`Supabase ${resposta.status}: ${detalhe.slice(0, 300)}`);
  }
  return resposta;
}

export function lerCorpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const body = await req.json();
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    const neighborhood = typeof body.neighborhood === "string" ? body.neighborhood.trim() : "";
    const honeypot = typeof body.website === "string" ? body.website : "";
    const consent = body.consent === true;
    const consentVersion = typeof body.consent_version === "string" ? body.consent_version : "";

    if (honeypot) return json({ ok: true, result: "created" });
    if (fullName.length < 3 || fullName.length > 120) return json({ error: "Informe seu nome completo." }, 400);
    if (phone.length < 10 || phone.length > 11) return json({ error: "Informe um telefone válido com DDD." }, 400);
    if (neighborhood.length < 2 || neighborhood.length > 80) return json({ error: "Informe seu bairro." }, 400);
    if (!consent || consentVersion !== "2026-12-06-v1") return json({ error: "É necessário autorizar expressamente a publicação do nome e aceitar o aviso de privacidade." }, 400);

    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    const secretKey = secretKeys.default;
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (!secretKey || !supabaseUrl) return json({ error: "Serviço temporariamente indisponível." }, 503);

    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(secretKey),
      { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
    );
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(phone));
    const phoneDigest = Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("");

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await admin.from("petition_signatures").insert({ full_name: fullName, phone_digest: phoneDigest, neighborhood, consent_at: new Date().toISOString(), consent_version: consentVersion });
    if (error?.code === "23505") return json({ ok: true, result: "duplicate" });
    if (error) {
      console.error("Signature insert failed:", error.code);
      return json({ error: "Não foi possível registrar agora. Tente novamente." }, 500);
    }
    return json({ ok: true, result: "created" });
  } catch {
    return json({ error: "Não foi possível processar a assinatura." }, 400);
  }
});

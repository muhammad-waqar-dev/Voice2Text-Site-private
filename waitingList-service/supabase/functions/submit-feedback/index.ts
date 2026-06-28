// ============================================================================
// Supabase Edge Function: submit-feedback
// Handles two payload types from the landing page:
//   { type: "vote",    solution: 0..3 }
//   { type: "comment", name, solution, rating, comment }
// Deploy: supabase functions deploy submit-feedback --no-verify-jwt
// ============================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*", // tighten to your Pages domain in production
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// crude hash of IP for soft vote-dedupe (not security-grade)
async function ipHash(req: Request): Promise<string> {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "0";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  try {
    const body = await req.json();
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SERVICE_ROLE_KEY")!);

    if (body.type === "vote") {
      const sol = Number(body.solution);
      if (!(sol >= 0 && sol <= 3)) return json({ error: "bad solution" }, 400);
      const { error } = await supabase.from("votes").insert({ solution: sol, voter_hash: await ipHash(req) });
      if (error) return json({ error: error.message }, 500);
      const { data } = await supabase.from("vote_counts").select("*");
      return json({ ok: true, counts: data });
    }

    if (body.type === "comment") {
      const comment = String(body.comment ?? "").slice(0, 1000).trim();
      if (!comment) return json({ error: "empty comment" }, 400);
      const { error } = await supabase.from("comments").insert({
        name: (body.name ?? "").toString().slice(0, 80) || null,
        solution: Number(body.solution),
        rating: Math.max(1, Math.min(5, Number(body.rating) || 5)),
        comment,
        // approved: false,   // <- uncomment to require moderation before it shows
      });
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    return json({ error: "unknown type" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

// ============================================================================
// Supabase Edge Function: get-feedback
// Read-only feed for the landing page:
//   - vote tallies from public.vote_counts
//   - latest approved comments (newest first, limit 50)
// Accepts GET (and POST for convenience). No body required.
// Deploy: supabase functions deploy get-feedback --no-verify-jwt
// ============================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*", // tighten to your Pages domain in production
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "method not allowed" }, 405);

  try {
    // service role preferred; fall back to anon (read policies allow both)
    const key = Deno.env.get("SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, key);

    const { data: counts, error: cErr } = await supabase.from("vote_counts").select("*");
    if (cErr) return json({ error: cErr.message }, 500);

    const { data: comments, error: mErr } = await supabase
      .from("comments")
      .select("name, solution, rating, comment, created_at")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(50);
    if (mErr) return json({ error: mErr.message }, 500);

    return json({ ok: true, counts: counts ?? [], comments: comments ?? [] });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

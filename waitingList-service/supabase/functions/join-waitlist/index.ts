// ============================================================================
// Supabase Edge Function: join-waitlist
// - Validates email, inserts into public.waitlist (service role → bypasses RLS)
// - Sends a confirmation email via Resend
// Deploy:  supabase functions deploy join-waitlist --no-verify-jwt
// Secrets: supabase secrets set RESEND_API_KEY=... FROM_EMAIL=... SERVICE_ROLE_KEY=...
// ============================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*", // tighten to your Pages domain in production
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  try {
    const { email, preferred_solution, country, language, goal } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email)))
      return json({ error: "invalid email" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SERVICE_ROLE_KEY")!, // service role: bypasses RLS for the insert
    );

    // upsert so re-submits don't error on the unique(email) constraint
    const { error } = await supabase
      .from("waitlist")
      .upsert(
        {
          email,
          preferred_solution,
          country,
          language,
          goal,
          user_agent: req.headers.get("user-agent") ?? null,
        },
        { onConflict: "email" },
      );

    if (error) return json({ error: error.message }, 500);

    // ---- send confirmation email via Resend (best-effort) ----
    const RESEND = Deno.env.get("RESEND_API_KEY");
    if (RESEND) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: Deno.env.get("FROM_EMAIL") ?? "Voice2Text <onboarding@resend.dev>",
          to: [email],
          subject: "You're on the Voice2Text waitlist 🎙️",
          html: `<h2>Thanks for joining!</h2>
            <p>You picked <b>${preferred_solution ?? "—"}</b> and care most about <b>${goal ?? "—"}</b>.</p>
            <p>We'll email you the moment the MVP is live. Reply with any feature you need for
            <b>${language ?? "your language"}</b>.</p>
            <p>— The Voice2Text team</p>`,
        }),
      }).catch(() => {/* don't fail the signup if email fails */});
    }

    return json({ ok: true, message: "You're on the waitlist" });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

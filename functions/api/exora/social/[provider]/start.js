import { proxyExora } from "../../../../../_lib/exora.js";

const ALLOWED = new Set(["youtube", "twitch", "reddit"]);

export async function onRequestPost({ request, env, params }) {
  const provider = String(params.provider || "").toLowerCase();
  if (!ALLOWED.has(provider)) {
    return new Response(JSON.stringify({ ok: false, error: "Plateforme sociale inconnue." }), {
      status: 404,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return proxyExora({ request, env }, "POST", "/api/v1/social/" + provider + "/start");
}

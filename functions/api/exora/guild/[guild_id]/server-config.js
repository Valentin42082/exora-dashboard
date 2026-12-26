import { proxyExora, readJsonBody } from "../../../../../_lib/exora.js";

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  if (!/^\d{15,22}$/.test(guildId)) {
    return new Response(JSON.stringify({ ok: false, error: "Identifiant de serveur invalide." }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;

  return proxyExora(
    { request, env },
    "PATCH",
    "/api/v1/guild/" + guildId + "/server-config",
    parsed.body
  );
}

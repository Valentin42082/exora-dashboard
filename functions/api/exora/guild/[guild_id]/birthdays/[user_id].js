import { proxyExora } from "../../../../../_lib/exora.js";

export async function onRequestDelete({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const userId = String(params.user_id || "");
  if (!/^\d{15,22}$/.test(guildId) || !/^\d{15,22}$/.test(userId)) {
    return new Response(JSON.stringify({ ok: false, error: "Identifiant invalide." }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return proxyExora({ request, env }, "DELETE", "/api/v1/guild/" + guildId + "/birthdays/" + userId);
}

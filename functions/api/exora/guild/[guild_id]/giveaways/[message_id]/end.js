import { proxyExora } from "../../../../../../../_lib/exora.js";

export async function onRequestPost({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const messageId = String(params.message_id || "");
  if (!/^\d{15,22}$/.test(guildId) || !/^\d{15,22}$/.test(messageId)) {
    return new Response(JSON.stringify({ ok: false, error: "Identifiant invalide." }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return proxyExora({ request, env }, "POST", "/api/v1/guild/" + guildId + "/giveaways/" + messageId + "/end");
}

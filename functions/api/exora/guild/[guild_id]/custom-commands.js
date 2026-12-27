import { proxyExora, readJsonBody } from "../../../../_lib/exora.js";

function invalidGuild() {
  return new Response(JSON.stringify({ ok: false, error: "Identifiant de serveur invalide." }), {
    status: 400,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  if (!/^\d{15,22}$/.test(guildId)) return invalidGuild();
  return proxyExora({ request, env }, "GET", "/api/v1/guild/" + guildId + "/custom-commands");
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  if (!/^\d{15,22}$/.test(guildId)) return invalidGuild();
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  return proxyExora({ request, env }, "PATCH", "/api/v1/guild/" + guildId + "/custom-commands", parsed.body);
}

export async function onRequestPost({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  if (!/^\d{15,22}$/.test(guildId)) return invalidGuild();
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  return proxyExora({ request, env }, "POST", "/api/v1/guild/" + guildId + "/custom-commands", parsed.body);
}

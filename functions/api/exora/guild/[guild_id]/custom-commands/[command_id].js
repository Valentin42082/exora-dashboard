import { proxyExora, readJsonBody } from "../../../../../_lib/exora.js";

function invalidIds() {
  return new Response(JSON.stringify({ ok: false, error: "Identifiant invalide." }), {
    status: 400,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const commandId = String(params.command_id || "");
  if (!/^\d{15,22}$/.test(guildId) || !/^\d+$/.test(commandId)) return invalidIds();
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  return proxyExora({ request, env }, "PATCH", "/api/v1/guild/" + guildId + "/custom-commands/" + commandId, parsed.body);
}

export async function onRequestDelete({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const commandId = String(params.command_id || "");
  if (!/^\d{15,22}$/.test(guildId) || !/^\d+$/.test(commandId)) return invalidIds();
  return proxyExora({ request, env }, "DELETE", "/api/v1/guild/" + guildId + "/custom-commands/" + commandId);
}

import { proxyExora, readJsonBody } from "../../../../../_lib/exora.js";

function invalidIds() {
  return new Response(JSON.stringify({ ok: false, error: "Identifiant invalide." }), {
    status: 400,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const panelId = String(params.panel_id || "");
  if (!/^\\d{15,22}$/.test(guildId) || !/^[a-f0-9]{12}$/i.test(panelId)) return invalidIds();
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  return proxyExora({ request, env }, "PATCH", "/api/v1/guild/" + guildId + "/reaction-roles/" + panelId, parsed.body);
}

export async function onRequestDelete({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const panelId = String(params.panel_id || "");
  if (!/^\\d{15,22}$/.test(guildId) || !/^[a-f0-9]{12}$/i.test(panelId)) return invalidIds();
  return proxyExora({ request, env }, "DELETE", "/api/v1/guild/" + guildId + "/reaction-roles/" + panelId);
}

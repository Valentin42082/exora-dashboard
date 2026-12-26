import { proxyExora, readJsonBody } from "../../../../../../_lib/exora.js";

function invalidGuild() {
  return new Response(JSON.stringify({ ok: false, error: "Identifiant de serveur invalide." }), {
    status: 400,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function invalidRole() {
  return new Response(JSON.stringify({ ok: false, error: "Identifiant de rôle invalide." }), {
    status: 400,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const roleId = String(params.role_id || "");
  if (!/^\d{15,22}$/.test(guildId)) return invalidGuild();
  if (!/^\d{15,22}$/.test(roleId)) return invalidRole();
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  return proxyExora({ request, env }, "PATCH", "/api/v1/guild/" + guildId + "/levels/roles/" + roleId, parsed.body);
}

export async function onRequestDelete({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const roleId = String(params.role_id || "");
  if (!/^\d{15,22}$/.test(guildId)) return invalidGuild();
  if (!/^\d{15,22}$/.test(roleId)) return invalidRole();
  return proxyExora({ request, env }, "DELETE", "/api/v1/guild/" + guildId + "/levels/roles/" + roleId);
}

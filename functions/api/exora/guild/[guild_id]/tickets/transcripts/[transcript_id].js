import { proxyExora } from "../../../../../../_lib/exora.js";

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guild_id || "");
  const transcriptId = String(params.transcript_id || "");
  if (!/^\d{15,22}$/.test(guildId) || !/^\d+$/.test(transcriptId)) {
    return new Response(JSON.stringify({ ok: false, error: "Identifiant invalide." }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  return proxyExora(
    { request, env },
    "GET",
    "/api/v1/guild/" + guildId + "/tickets/transcripts/" + transcriptId
  );
}

import { redirect } from "../../_lib/auth.js";

export async function onRequestGet({ env }) {
  if (!env.DISCORD_CLIENT_ID) {
    return new Response("L'identifiant de l'application Discord n'est pas configuré.", { status: 500 });
  }
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    scope: "bot applications.commands",
    permissions: env.DISCORD_BOT_PERMISSIONS || "0",
  });
  return redirect("https://discord.com/oauth2/authorize?" + params.toString());
}

import { seal, setCookie, redirect } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DISCORD_CLIENT_ID || !env.DISCORD_REDIRECT_URI || !env.SESSION_SECRET) {
    return new Response("Configuration OAuth incomplète. Vérifie DISCORD_CLIENT_ID, DISCORD_REDIRECT_URI et SESSION_SECRET dans Cloudflare.", { status: 500 });
  }

  const state = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
  const stateCookie = await seal({ state, createdAt: Date.now() }, env.SESSION_SECRET);
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    response_type: "code",
    redirect_uri: env.DISCORD_REDIRECT_URI,
    scope: "identify guilds",
    state,
  });

  return redirect(`https://discord.com/oauth2/authorize?${params}`, {
    "Set-Cookie": setCookie("exora_oauth_state", stateCookie, 600),
  });
}

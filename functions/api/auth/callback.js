import { clearCookie, cookie, redirect, seal, unseal, setCookie } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const savedState = await unseal(cookie(request, "exora_oauth_state"), env.SESSION_SECRET);

  const clearState = clearCookie("exora_oauth_state");
  if (!code || !returnedState || !savedState || savedState.state !== returnedState || Date.now() - savedState.createdAt > 10 * 60 * 1000) {
    return redirect("/dashboard?auth_error=state", { "Set-Cookie": clearState });
  }

  const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: env.DISCORD_REDIRECT_URI,
    }),
  });

  const tokens = await tokenResponse.json();
  if (!tokenResponse.ok || !tokens.access_token) {
    return redirect("/dashboard?auth_error=token", { "Set-Cookie": clearState });
  }

  const session = await seal({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + (tokens.expires_in || 3600) * 1000,
  }, env.SESSION_SECRET);

  return redirect("/dashboard", {
    "Set-Cookie": [
      setCookie("exora_session", session, tokens.expires_in || 3600),
      clearState,
    ],
  });
}

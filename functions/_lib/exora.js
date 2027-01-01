import { cookie, json, unseal } from "./auth.js";

const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

async function sha256Hex(value) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

export async function proxyExora({ request, env }, method, apiPath, body = "") {
  if (!env.SESSION_SECRET || !env.EXORA_API_SECRET || !env.EXORA_API_BASE_URL) {
    return json({ ok: false, error: "Configuration Cloudflare incomplète." }, 500);
  }

  const session = await unseal(cookie(request, "exora_session"), env.SESSION_SECRET);
  if (!session?.accessToken || !session.expiresAt || session.expiresAt <= Date.now()) {
    return json({ ok: false, error: "session_expired" }, 401);
  }

  // L'identité Discord est obtenue côté serveur : aucun user_id fourni par le navigateur n'est accepté.
  const discordResponse = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
  if (discordResponse.status === 401) {
    return json({ ok: false, error: "session_expired" }, 401);
  }
  if (!discordResponse.ok) {
    return json({ ok: false, error: "discord_api_error" }, 502);
  }
  const discordUser = await discordResponse.json();
  if (!/^\d{15,22}$/.test(String(discordUser.id || ""))) {
    return json({ ok: false, error: "discord_identity_invalid" }, 502);
  }

  const base = env.EXORA_API_BASE_URL.replace(/\/+$/, "");
  const target = new URL(apiPath, base);
  if (target.origin !== new URL(base).origin) {
    return json({ ok: false, error: "invalid_api_path" }, 400);
  }

  const creatorToken = cookie(request, "exora_creator_unlock") || "";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const bodyHash = await sha256Hex(body);
  const canonicalParts = [timestamp, nonce, method.toUpperCase(), target.pathname + target.search, bodyHash];
  // Compatibilité avec l’API Orion actuelle : le jeton créateur n’est signé que lorsqu’il existe.
  if (creatorToken) canonicalParts.push(creatorToken);
  const canonical = canonicalParts.join("\n");
  const signature = await hmacHex(env.EXORA_API_SECRET, canonical);

  let upstream;
  try {
    upstream = await fetch(target.toString(), {
      method: method.toUpperCase(),
      headers: {
        "X-Exora-Timestamp": timestamp,
        "X-Exora-Nonce": nonce,
        "X-Exora-User-ID": String(discordUser.id),
        "X-Exora-Signature": signature,
        "X-Exora-Creator-Unlock": creatorToken,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body } : {}),
    });
  } catch {
    return json({ ok: false, error: "orion_unreachable" }, 502);
  }

  const responseBody = await upstream.text();
  return new Response(responseBody, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function readJsonBody(request) {
  const body = await request.text();
  if (!body || body.length > 100_000) {
    return { error: json({ ok: false, error: "Corps de requête vide ou trop volumineux." }, 400) };
  }
  try {
    JSON.parse(body);
    return { body };
  } catch {
    return { error: json({ ok: false, error: "JSON invalide." }, 400) };
  }
}

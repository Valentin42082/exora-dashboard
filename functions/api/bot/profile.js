const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(value) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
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

export async function onRequestGet({ env }) {
  if (!env.EXORA_API_SECRET || !env.EXORA_API_BASE_URL) {
    return Response.json({ ok: false, error: "Configuration Exora incomplète." }, {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const base = env.EXORA_API_BASE_URL.replace(/\\/+$/, "");
  const target = new URL("/api/v1/public/bot-profile", base);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const bodyHash = await sha256Hex("");
  const canonical = [timestamp, nonce, "GET", target.pathname + target.search, bodyHash, ""].join("\\n");
  const signature = await hmacHex(env.EXORA_API_SECRET, canonical);

  let upstream;
  try {
    upstream = await fetch(target.toString(), {
      method: "GET",
      headers: {
        "X-Exora-Timestamp": timestamp,
        "X-Exora-Nonce": nonce,
        "X-Exora-User-ID": "0",
        "X-Exora-Signature": signature,
        "X-Exora-Creator-Unlock": "",
      },
    });
  } catch {
    return Response.json({ ok: false, error: "orion_unreachable" }, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

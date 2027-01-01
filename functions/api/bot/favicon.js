import { onRequestGet as getBotProfile } from "./profile.js";

export async function onRequestGet(context) {
  const profileResponse = await getBotProfile(context);
  if (!profileResponse.ok) {
    return new Response(null, { status: profileResponse.status, headers: { "Cache-Control": "no-store" } });
  }

  let profile;
  try {
    profile = await profileResponse.json();
  } catch {
    return new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } });
  }

  if (!profile?.ok || !profile.avatar_url) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const avatar = await fetch(profile.avatar_url, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!avatar.ok) return new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } });
    return new Response(avatar.body, {
      headers: {
        "Content-Type": avatar.headers.get("Content-Type") || "image/png",
        "Cache-Control": "public, max-age=60, stale-while-revalidate=30",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}

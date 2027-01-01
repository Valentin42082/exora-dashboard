import { proxyExora, readJsonBody } from "../../../../../_lib/exora.js";
import { cookie, json, setCookie } from "../../../../../_lib/auth.js";
export async function onRequestPost(context) {
  const parsed = await readJsonBody(context.request);
  if (parsed.error) return parsed.error;
  const upstream = await proxyExora(context, "POST", "/api/v1/creator/security/unlock", parsed.body);
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok || !data.ok || !data.unlock_token) return json(data, upstream.status);
  const { unlock_token, ...safeData } = data;
  return json(safeData, 200, { "Set-Cookie": setCookie("exora_creator_unlock", unlock_token, 60 * 60 * 24) });
}

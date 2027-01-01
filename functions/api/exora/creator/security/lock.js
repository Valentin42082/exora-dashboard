import { proxyExora } from "../../../../../_lib/exora.js";
import { clearCookie, json } from "../../../../../_lib/auth.js";
export async function onRequestPost(context) {
  const upstream = await proxyExora(context, "POST", "/api/v1/creator/security/lock", "");
  const data = await upstream.json().catch(() => ({}));
  return json(data, upstream.status, { "Set-Cookie": clearCookie("exora_creator_unlock") });
}

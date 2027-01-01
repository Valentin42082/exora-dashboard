import { proxyExora, readJsonBody } from "../../../../../_lib/exora.js";
export async function onRequestPost(context) {
  const parsed = await readJsonBody(context.request);
  if (parsed.error) return parsed.error;
  return proxyExora(context, "POST", "/api/v1/creator/security/setup/confirm", parsed.body);
}

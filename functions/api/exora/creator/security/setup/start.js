import { proxyExora } from "../../../../../_lib/exora.js";
export async function onRequestPost(context) {
  return proxyExora(context, "POST", "/api/v1/creator/security/setup/start", "");
}

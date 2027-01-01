import { proxyExora } from "../../../_lib/exora.js";
export async function onRequestGet(context) {
  return proxyExora(context, "GET", "/api/v1/creator/overview");
}

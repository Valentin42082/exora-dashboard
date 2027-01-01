import { clearCookie, redirect } from "../../_lib/auth.js";
import { proxyExora } from "../../_lib/exora.js";

export async function onRequestGet(context) {
  try {
    await proxyExora(context, "POST", "/api/v1/creator/security/lock", "");
  } catch {}
  return redirect("/", {
    "Set-Cookie": [
      clearCookie("exora_session"),
      clearCookie("exora_creator_unlock"),
    ],
  });
}

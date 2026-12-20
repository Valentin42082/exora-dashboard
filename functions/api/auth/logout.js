import { clearCookie, redirect } from "../../_lib/auth.js";

export async function onRequestGet() {
  return redirect("/", {
    "Set-Cookie": clearCookie("exora_session"),
  });
}

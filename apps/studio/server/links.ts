import type { Env } from "./db";

export function publicBase(env: Env) {
  if (!env.PUBLIC_URL || new URL(env.APP_URL).hostname === "localhost") return env.APP_URL + "/i";
  return env.PUBLIC_URL.replace(/\/+$/, "");
}

import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

try {
  writeFileSync(
    ".dev.vars",
    [
      "APP_URL=http://localhost:8787",
      "ADMIN_EMAIL=admin@example.test",
      "LOCAL_OTP=1",
      "BETTER_AUTH_SECRET=" + randomBytes(32).toString("hex"),
      "",
    ].join("\n"),
    { flag: "wx", mode: 0o600 },
  );
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

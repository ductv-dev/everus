import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import {
  blank,
  invitationSchema,
  counter,
  snapshot,
  publishErrors,
  anniversary,
  keys,
} from "../lib/invitation.ts";

const db = new DatabaseSync(":memory:");
for (const file of ["0001_auth", "0002_studio", "0003_templates"])
  db.exec(readFileSync(new URL("../migrations/" + file + ".sql", import.meta.url), "utf8"));
const policies = db.prepare("SELECT * FROM components").all();

function sample() {
  const card = blank("song-hy");
  card.first = "An";
  card.second = "Bình";
  card.events = [{ at: "2027-12-18T09:00", title: "Lễ cưới", address: "Hà Nội" }];
  return card;
}

test("registry matches migrations, rejects duplicate, unknown and missing blocks", () => {
  assert.deepEqual(policies.map((p) => p.key).sort(), keys.slice().sort());
  const d = sample();
  assert.ok(invitationSchema.safeParse(d).success);
  d.blocks[0].key = "hero.arch";
  assert.equal(invitationSchema.safeParse(d).success, false);
  d.blocks[0].key = "unknown";
  assert.equal(invitationSchema.safeParse(d).success, false);
  d.blocks.pop();
  assert.equal(invitationSchema.safeParse(d).success, false);
});
test("public revision strips hidden content and non-cover photos", () => {
  const d = sample();
  d.familyA = "Private";
  d.photos = ["first", "private"];
  d.blocks[0].visible = false;
  const data = snapshot(d);
  assert.equal(data.familyA, undefined);
  assert.equal(data.note, undefined);
  assert.deepEqual(data.photos, ["first"]);
  assert.ok(data.blocks.every((x) => x.visible));
});
test("free can keep a published premium variant, new cards require Pro", () => {
  const d = sample();
  d.blocks[0].key = "intro.envelope";
  assert.equal(publishErrors(d, policies, false).length, 1);
  assert.deepEqual(publishErrors(d, policies, true), []);
  assert.deepEqual(publishErrors(d, policies, false, snapshot(d)), []);
  d.blocks[0].visible = false;
  assert.deepEqual(publishErrors(d, policies, false), []);
});
test("Vietnam midnight, ceremony, leap day and anniversary", () => {
  const at = "2027-12-18T09:00";
  assert.match(counter(at, Date.parse("2027-12-18T01:59:59Z")).value, /00:00:01/);
  assert.match(counter(at, Date.parse("2027-12-18T02:00:00Z")).value, /hôm nay/);
  assert.equal(counter(at, Date.parse("2027-12-18T17:00:00Z")).value, "1 ngày");
  assert.equal(counter(at, Date.parse("2028-12-18T02:00:00Z")).value, "366 ngày");
  assert.equal(anniversary("2028-02-29", "2029-02-28"), true);
  assert.equal(anniversary("2028-02-29", "2032-02-28"), false);
  assert.equal(anniversary("2028-02-29", "2028-02-29"), false);
});
test("a payment only upgrades the matching invitation, revision stored atomically", () => {
  db.exec(`INSERT INTO user VALUES('u','u','a@example.test',1,NULL,0,0);
    INSERT INTO invitations(id,owner,slug,draft,updated) VALUES('a','u','test-a','{}',1),('b','u','test-b','{}',1);
    INSERT INTO orders(code,invitation,amount,created) VALUES(1,'a',50000,0);
    UPDATE orders SET paid=1 WHERE code=1 AND paid IS NULL;
    UPDATE invitations SET published='{}',version=2 WHERE id='a';`);
  assert.deepEqual(
    db
      .prepare("SELECT pro FROM invitations ORDER BY id")
      .all()
      .map((r) => r.pro),
    [1, 0],
  );
  assert.equal(db.prepare("SELECT version FROM revisions").get().version, 2);
});

test("anniversary cron requires opt-in, sends once per year and honors cancellation", async (t) => {
  const { anniversaries } = await import("../server/mail.ts");
  const database = new DatabaseSync(":memory:");
  for (const name of ["0001_auth", "0002_studio"]) {
    database.exec(readFileSync(new URL("../migrations/" + name + ".sql", import.meta.url), "utf8"));
  }
  database.exec("INSERT INTO user VALUES('u','u','a@example.test',1,NULL,0,0)");
  const sql =
    "INSERT INTO invitations(id,owner,slug,draft,updated,pro,notify,published,unsubscribe) VALUES('i','u','slug','{}',0,1,0,?,'test-code')";
  database.prepare(sql).run(JSON.stringify(snapshot(sample())));
  const env = {
    APP_URL: "http://localhost:8791",
    RESEND_API_KEY: "test",
    MAIL_FROM: "a@example.test",
    DB: {
      prepare(query) {
        const stmt = database.prepare(query);
        return {
          all: () => ({ results: stmt.all() }),
          bind: (...params) => ({ run: () => ({ meta: stmt.run(...params) }) }),
        };
      },
    },
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (_url, params) => {
    calls.push(JSON.parse(params.body));
    return new Response(null, { status: 200 });
  });
  const day = Date.parse("2028-12-18T01:00:00Z");
  await anniversaries(env, day);
  assert.equal(calls.length, 0);
  database.exec("UPDATE invitations SET notify=1");
  await anniversaries(env, day);
  await anniversaries(env, day);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].to, ["a@example.test"]);
  assert.match(calls[0].text, /stop=test-code/);
  database.exec("UPDATE invitations SET notify=0,unsubscribe=NULL");
  await anniversaries(env, Date.parse("2029-12-18T01:00:00Z"));
  assert.equal(calls.length, 1);
  database.close();
});

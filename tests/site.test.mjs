import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { clean, inquiry, publicCopy } from "../lib/model.mjs";
import { mime, sendGmail, report } from "../lib/google.mjs";
import { generateKeyPairSync } from "node:crypto";
const json = (f) => JSON.parse(fs.readFileSync("lib/" + f + ".json", "utf8"));
const initial = { ...json("base"), services: json("services") };
test("Public catalog renders and references local assets", () => {
  const d = clean(initial);
  assert.equal(d.services.length, 15);
  assert.equal(new Set(d.services.map((x) => x.image)).size, 15);
  for (const row of d.services) {
    assert.ok(
      row.image && row.caption && row.details && row.deliverables && row.brief,
    );
    assert.ok(!Object.values(row).join(" ").includes("guru.com"));
  }
  assert.ok(!JSON.stringify(d.services).includes("://"));
  assert.equal(
    d.projects.find((x) => x.name === "GitSensor").image,
    "/gitsensor.png",
  );
  for (const p of [...d.projects, ...d.services])
    if (p.image) assert.ok(fs.existsSync("public" + p.image));
});
test("Reject unsafe links and exclude draft testimonials", () => {
  const d = structuredClone(initial);
  d.settings.github = "javascript:alert(1)";
  assert.throws(() => clean(d));
  assert.equal(
    publicCopy({
      ...initial,
      testimonials: [{ published: true }, { published: false }],
    }).testimonials.length,
    1,
  );
});
test("Reject address lists, header injection and empty enquiries", () => {
  const lead = {
    name: "Jo",
    email: "jo@example.com",
    service: "GitSensor",
    message: "I need a label audit.",
  };
  assert.deepEqual(inquiry(lead), lead);
  for (const bad of [
    { email: "a@b.com,c@d.com" },
    { name: "x\nbcc:y" },
    { message: " " },
    { trap: "robot" },
  ])
    assert.equal(inquiry({ ...lead, ...bad }), null);
});
test("Gmail MIME is plain text with a single recipient and encoded subject", () => {
  const args = [
    "from@example.org",
    "test@example.net",
    "摄像机",
    "Hello from Shenyang",
  ];
  const raw = Buffer.from(mime(...args), "base64url").toString();
  assert.match(raw, /Content-Type: text\/plain/);
  assert.ok(raw.includes("To: test@example.net\r\n"));
  assert.equal(
    Buffer.from(raw.split("\r\n\r\n")[1], "base64").toString(),
    args[3],
  );
  assert.throws(() => mime(args[0], args[1], "x\nBcc: injected", "x"));
});
test("Google clients use a mocked send endpoint and aggregate reports only", async (t) => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.GA_PRIVATE_KEY = privateKey.export({
    format: "pem",
    type: "pkcs8",
  });
  process.env.GMAIL_ADDRESS = "test@example.org";
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, opt) => {
    calls.push(url);
    if (url.includes("oauth2")) return Response.json({ access_token: "dummy" });
    if (url.includes("gmail.googleapis")) {
      assert.ok(JSON.parse(opt.body).raw);
      return Response.json({ id: "demo" });
    }
    return Response.json({
      rows: [{ metricValues: [{ value: "25" }, { value: "52" }] }],
    });
  });
  await sendGmail(
    { email: "lead@example.net", service: "Test" },
    "A test reply",
  );
  assert.deepEqual((await report(7)).total, ["Total", "25", "52"]);
  assert.equal(calls.length, 6);
});

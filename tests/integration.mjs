// Production Next server against an isolated, in-memory Supabase HTTP fixture.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
const leads = [];
let content = null;
const fixture = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost"),
    path = url.pathname;
  const send = (data, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (path === "/auth/v1/user")
    return send({
      id: req.headers.authorization === "Bearer test-owner" ? "owner" : "other",
      aud: "authenticated",
      email: "owner@example.org",
    });
  if (path.includes("/storage/v1/object/")) return send({ Key: "image.png" });
  let raw = "";
  for await (let part of req) raw += part;
  const body = raw ? JSON.parse(raw) : null;
  if (path.endsWith("/rpc/take_portfolio_slot")) return send(true);
  if (path.endsWith("/portfolio_content")) {
    if (body) content = body;
    return send(
      req.headers.accept?.includes("pgrst.object")
        ? content
        : content
          ? [content]
          : [],
    );
  }
  if (path.endsWith("/portfolio_enquiries")) {
    if (req.method === "POST")
      leads.push({ ...body, id: "test", status: "New", portfolio_replies: [] });
    if (req.method === "PATCH") leads[0].status = body.status;
    if (req.method === "DELETE") leads.splice(0);
    return send(leads);
  }
  return send({}, 404);
});
fixture.listen(0, "127.0.0.1");
await once(fixture, "listening");
const port = process.env.TEST_PORT || "3759";
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  {
    stdio: "inherit",
    windowsHide: true,
    env: {
      ...process.env,
      SUPABASE_URL: "http://127.0.0.1:" + fixture.address().port,
      SUPABASE_SECRET_KEY: "fixture",
      OWNER_USER_ID: "owner",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
);
try {
  const endpoint = "http://127.0.0.1:" + port;
  const call = (body = null, token = "test-owner", path = "/api/manage") =>
    fetch(endpoint + path, {
      method: body ? "POST" : "GET",
      body:
        body instanceof FormData
          ? body
          : body
            ? JSON.stringify(body)
            : undefined,
      headers: {
        ...(body instanceof FormData
          ? {}
          : { "content-type": "application/json" }),
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
    });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await call(null, "")).status === 403) break;
    } catch {}
    await wait(200);
  }
  assert.equal((await call(null, "")).status, 403);
  assert.equal((await call(null, "not-owner")).status, 403);
  const r = await call();
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.version, 0);
  d.document.profile.bio = "Integration test profile";
  d.document.testimonials = [
    { name: "Visitor", role: "Test", quote: "Private quote", published: false },
  ];
  assert.equal(
    (await call({ action: "save", version: 0, document: d.document })).status,
    200,
  );
  const html = await (await fetch(endpoint)).text();
  assert.ok(html.includes("Integration test profile"));
  assert.ok(!html.includes("Private quote"));
  const form = new FormData();
  form.set("image", new Blob(["fake"], { type: "image/png" }), "photo.png");
  assert.equal((await call(form)).status, 400);
  const lead = {
    name: "Customer",
    email: "person@example.org",
    service: "GitSensor",
    message: "Please audit my dataset.",
  };
  assert.equal((await call(lead, "", "/api/enquire")).status, 201);
  assert.equal((await (await call()).json()).leads.length, 1);
  assert.equal(
    (await call({ action: "status", status: "Closed", id: "test" })).status,
    200,
  );
  assert.equal(leads[0].status, "Closed");
  assert.equal((await call({ action: "delete", id: "test" })).status, 200);
  assert.equal(leads.length, 0);
  console.log(
    "PASS owner access, publishing, unpublished feedback, invalid image, enquiry submission, status and deletion",
  );
} finally {
  app.kill();
  fixture.closeAllConnections();
  fixture.close();
}

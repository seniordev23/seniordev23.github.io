// Local, interactive setup only. The owner authorizes a Google Desktop OAuth client.
import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
if (!process.argv[2])
  throw Error(
    "Supply a path to a Google desktop OAuth client JSON stored outside this repository.",
  );
if (existsSync(".env.gmail.local"))
  throw Error(
    "Move the previous .env.gmail.local to a safe location before starting again.",
  );
const { installed } = JSON.parse(readFileSync(process.argv[2], "utf8"));
if (!installed?.client_id || !installed?.client_secret)
  throw Error("Choose a desktop OAuth client.");
const state = randomBytes(32).toString("base64url"),
  verifier = randomBytes(48).toString("base64url");
let redirect;
const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Cache-Control", "no-store");
  const { searchParams: q } = new URL(req.url, redirect);
  if (q.get("state") !== state || !q.get("code")) {
    res.writeHead(400);
    res.end("No authorization received.");
    return;
  }
  server.close();
  try {
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id: installed.client_id,
        client_secret: installed.client_secret,
        redirect_uri: redirect,
        code_verifier: verifier,
        code: q.get("code"),
        grant_type: "authorization_code",
      }),
    });
    const data = await r.json();
    if (!r.ok || !data.refresh_token) throw Error();
    const entries = {
      GOOGLE_CLIENT_ID: installed.client_id,
      GOOGLE_CLIENT_SECRET: installed.client_secret,
      GMAIL_REFRESH_TOKEN: data.refresh_token,
    };
    writeFileSync(
      ".env.gmail.local",
      Object.entries(entries)
        .map(([k, v]) => k + "=" + JSON.stringify(v))
        .join("\n") + "\n",
      { mode: 0o600, flag: "wx" },
    );
    res.end("Authorization saved locally. You can close this tab.");
    console.log(
      "Saved the three server secrets in .env.gmail.local. Copy them to Netlify and remove the local file securely.",
    );
  } catch {
    res.writeHead(502);
    res.end(
      "Could not save the authorization. Check the desktop client and account permissions.",
    );
  }
});
server.listen(0, "127.0.0.1", () => {
  redirect = "http://127.0.0.1:" + server.address().port + "/";
  const p = new URLSearchParams({
    client_id: installed.client_id,
    redirect_uri: redirect,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/gmail.send",
    access_type: "offline",
    prompt: "consent",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state,
  });
  console.log(
    "Open this Google sign-in link on this computer. Select your sending account.\nhttps://accounts.google.com/o/oauth2/v2/auth?" +
      p,
  );
});
setTimeout(() => server.close(), 300000).unref();

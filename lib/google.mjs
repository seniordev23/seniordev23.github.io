import { createSign } from "node:crypto";
import { emailOK } from "./model.mjs";
const env = process.env;
const b64 = (s) => Buffer.from(s).toString("base64url");
export const hasMail = () =>
  !!(
    env.GMAIL_REFRESH_TOKEN &&
    env.GOOGLE_CLIENT_SECRET &&
    env.GOOGLE_CLIENT_ID &&
    emailOK(env.GMAIL_ADDRESS)
  );
export const hasReports = () =>
  !!(env.GA_PROPERTY_ID && env.GA_CLIENT_EMAIL && env.GA_PRIVATE_KEY);
async function getToken(params) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams(params),
    cache: "no-store",
  });
  if (!r.ok) throw Error("Google authorization failed");
  return (await r.json()).access_token;
}
export function mime(from, to, subject, text) {
  if (!emailOK(from) || !emailOK(to) || /[\r\n]/.test(subject))
    throw Error("Bad address");
  const payload = Buffer.from(text)
    .toString("base64")
    .match(/.{1,76}/g)
    ?.join("\r\n");
  const encoded = Array.from("Re: " + subject)
    .reduce(
      (chunks, char) => {
        if (Buffer.byteLength(chunks.at(-1) + char) > 42) chunks.push("");
        chunks[chunks.length - 1] += char;
        return chunks;
      },
      [""],
    )
    .map((s) => "=?UTF-8?B?" + Buffer.from(s).toString("base64") + "?=")
    .join("\r\n ");
  return b64(
    [
      "From: " + from,
      "To: " + to,
      "Subject: " + encoded,
      "Date: " + new Date().toUTCString(),
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      payload,
    ].join("\r\n"),
  );
}
export async function sendGmail(lead, text) {
  const token = await getToken({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    refresh_token: env.GMAIL_REFRESH_TOKEN,
    grant_type: "refresh_token",
  });
  const raw = mime(env.GMAIL_ADDRESS, lead.email, lead.service, text);
  const r = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    },
  );
  if (!r.ok) throw Error("Gmail error");
}
export async function report(days) {
  const now = Math.floor(Date.now() / 1000);
  const data =
    b64(JSON.stringify({ alg: "RS256", typ: "JWT" })) +
    "." +
    b64(
      JSON.stringify({
        iss: env.GA_CLIENT_EMAIL,
        scope: "https://www.googleapis.com/auth/analytics.readonly",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
      }),
    );
  const sig = createSign("RSA-SHA256")
    .update(data)
    .sign(env.GA_PRIVATE_KEY.replaceAll("\\n", "\n"), "base64url");
  const token = await getToken({
    assertion: data + "." + sig,
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
  });
  async function query(dim) {
    const r = await fetch(
      "https://analyticsdata.googleapis.com/v1beta/properties/" +
        env.GA_PROPERTY_ID +
        ":runReport",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dateRanges: [
            {
              startDate: days === 1 ? "today" : days - 1 + "daysAgo",
              endDate: "today",
            },
          ],
          metrics: [{ name: "totalUsers" }, { name: "screenPageViews" }],
          dimensions: dim ? [{ name: dim }] : [],
          limit: 20,
          orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
        }),
      },
    );
    if (!r.ok) throw Error("GA unavailable");
    return ((await r.json()).rows || []).map((x) => [
      x.dimensionValues?.[0]?.value || "Total",
      ...x.metricValues.map((v) => v.value),
    ]);
  }
  const [total, countries, sources] = await Promise.all(
    ["", "country", "sessionSourceMedium"].map(query),
  );
  return { total: total[0] || ["Total", 0, 0], countries, sources };
}

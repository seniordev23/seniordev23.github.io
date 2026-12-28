import { database, result } from "@/lib/server";
import { inquiry } from "@/lib/model.mjs";
import { createHmac } from "node:crypto";
export async function POST(req) {
  const db = database();
  if (!db)
    return result(
      { error: "The inbox is not connected. Please use email." },
      503,
    );
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 20000
  )
    return result({}, 400);
  const record = inquiry(await req.json().catch(() => null));
  if (!record)
    return result({ error: "Check your email and project brief." }, 400);
  const ip =
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0] ||
    "local";
  const k = createHmac("sha256", process.env.SUPABASE_SECRET_KEY)
    .update(ip)
    .digest("hex");
  const { data, error } = await db.rpc("take_portfolio_slot", { k });
  if (error) return result({}, 503);
  if (!data)
    return result({ error: "Please try again later or use email." }, 429);
  const saved = await db.from("portfolio_enquiries").insert(record);
  return saved.error ? result({}, 503) : result({ ok: true }, 201);
}

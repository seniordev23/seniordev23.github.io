import { createClient } from "@supabase/supabase-js";
import initial from "./base.json";
import services from "./services.json";
export const defaults = { ...initial, services };
export function database() {
  if (
    !process.env.SUPABASE_SECRET_KEY ||
    !(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)
  )
    return null;
  return createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (url, opts) => fetch(url, { ...opts, cache: "no-store" }),
      },
    },
  );
}
export async function readContent(db) {
  if (!db) return { document: defaults, version: 0 };
  const { data, error } = await db
    .from("portfolio_content")
    .select("document,version")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw Error("Database unavailable");
  if (!data) return { document: defaults, version: 0 };
  data.document.services = data.document.services.map((row) => {
    if ("details" in row) return row;
    const match = services.find((x) => x.name === row.name);
    const custom =
      row.image && row.image !== "/services.png" && row.image !== match?.image;
    return {
      ...row,
      image: custom ? row.image : match?.image || row.image || "",
      caption: custom ? "" : match?.caption || "",
      details: match?.details || "",
      deliverables: match?.deliverables || "",
      brief: match?.brief || "",
    };
  });
  return data;
}
export async function isOwner(req, db) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token || !db || !process.env.OWNER_USER_ID) return false;
  const { data, error } = await db.auth.getUser(token);
  return !error && data.user?.id === process.env.OWNER_USER_ID;
}
export function result(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

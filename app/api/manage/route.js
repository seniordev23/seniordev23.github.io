import { database, readContent, isOwner, result } from "@/lib/server";
import { clean, statuses } from "@/lib/model.mjs";
import { sendGmail, report, hasMail, hasReports } from "@/lib/google.mjs";
const fail = (error, status = 400) => result({ error }, status);
export async function GET(req) {
  const db = database();
  if (!(await isOwner(req, db))) return fail("Owner sign-in required.", 403);
  const url = new URL(req.url);
  try {
    if (url.searchParams.has("days")) {
      const days = Number(url.searchParams.get("days"));
      if (!hasReports() || ![1, 7, 30, 90].includes(days))
        return fail(
          "Configure the GA4 property and read-only service account.",
        );
      return result(await report(days));
    }
    const { data, error } = await db
      .from("portfolio_enquiries")
      .select("*,portfolio_replies(*)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return result({
      ...(await readContent(db)),
      leads: data,
      mail: hasMail(),
      analytics: hasReports(),
    });
  } catch {
    return fail(
      "Could not load data. Check the database or Google Analytics configuration.",
      503,
    );
  }
}
export async function POST(req) {
  const db = database();
  if (!(await isOwner(req, db))) return fail("Owner sign-in required.", 403);
  if (Number(req.headers.get("content-length")) > 4200000)
    return fail("Upload must be under 4 MB.");
  if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
    const file = (await req.formData()).get("image");
    if (!file || file.size > 4000000 || !file.size)
      return fail("Choose an image under 4 MB.");
    const buf = Buffer.from(await file.arrayBuffer());
    const ext =
      buf.subarray(0, 3).toString("hex") === "ffd8ff"
        ? "jpeg"
        : buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
          ? "png"
          : buf.toString("ascii", 0, 4) === "RIFF" &&
              buf.toString("ascii", 8, 12) === "WEBP"
            ? "webp"
            : null;
    if (!ext || file.type !== "image/" + ext)
      return fail("Use a PNG, JPEG or WebP image.");
    const bucket = db.storage.from("portfolio-images");
    const { data, error } = await bucket.upload(
      crypto.randomUUID() + "." + ext,
      buf,
      { contentType: file.type },
    );
    return error
      ? fail("Storage upload failed. Check bucket configuration.")
      : result({ url: bucket.getPublicUrl(data.path).data.publicUrl });
  }
  const b = await req.json().catch(() => ({}));
  if (b?.action === "save") {
    let document;
    try {
      document = clean(b.document);
    } catch {
      return fail("Check required fields, contact email and HTTPS links.");
    }
    if (
      !Number.isSafeInteger(b.version) ||
      JSON.stringify(document).length > 500000
    )
      return fail("Invalid version or document too large.");
    const row = { id: 1, document, version: b.version + 1 },
      table = db.from("portfolio_content");
    const { data, error } = await (
      b.version
        ? table.update(row).eq("id", 1).eq("version", b.version)
        : table.insert(row)
    )
      .select("version")
      .maybeSingle();
    if (error || !data)
      return fail("Unable to save. Reload to check for newer edits.", 409);
    return result(data);
  }
  if (!b?.id) return fail("Missing enquiry.");
  const table = db.from("portfolio_enquiries");
  if (
    b.action === "delete" ||
    (b.action === "status" && statuses.includes(b.status))
  ) {
    const { error } = await (
      b.action === "delete"
        ? table.delete()
        : table.update({ status: b.status })
    ).eq("id", b.id);
    return error ? fail("Could not update enquiry.") : result({ ok: true });
  }
  if (
    b.action !== "reply" ||
    !hasMail() ||
    typeof b.body !== "string" ||
    !b.body.trim() ||
    b.body.length > 7000
  )
    return fail("Enter a reply and configure Gmail first.");
  const { data: lead } = await table.select().eq("id", b.id).single();
  if (!lead) return fail("Enquiry not found.", 404);
  const replies = db.from("portfolio_replies");
  const { error } = await replies.insert({
    id: b.requestId,
    enquiry: b.id,
    body: b.body,
  });
  if (error)
    return fail(
      "Reply already submitted or unavailable. Check the conversation before retrying.",
      409,
    );
  try {
    await sendGmail(lead, b.body);
  } catch {
    await replies.update({ state: "Unconfirmed" }).eq("id", b.requestId);
    return fail(
      "Gmail could not confirm delivery. Check Sent before retrying.",
      502,
    );
  }
  const saved = await replies.update({ state: "Sent" }).eq("id", b.requestId);
  await table.update({ status: "Replied" }).eq("id", b.id);
  return result({
    ok: true,
    warning: saved.error ? "Sent, but the status could not be saved." : "",
  });
}

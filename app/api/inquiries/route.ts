import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { options } from "../../services";

export const runtime = "nodejs";
const fail = (status = 400) => Response.json({ ok: false }, { status });

export async function POST(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403);
  if (Number(request.headers.get("content-length")) > 14000) return fail(413);
  const data = await request.json().catch(() => null);
  if (!data || data.website) return fail();
  const clean = (key: string) =>
    typeof data[key] === "string" ? data[key].trim() : "";
  const name = clean("name"),
    email = clean("email"),
    topic = clean("topic"),
    message = clean("message"),
    kind = clean("kind");
  if (
    !["Services", "Employment"].includes(kind) ||
    !options.includes(topic) ||
    !name ||
    name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    !message ||
    message.length > 2000
  )
    return fail();
  const body = JSON.stringify({
    id: crypto.randomUUID(),
    created: new Date(),
    kind,
    name,
    email,
    topic,
    message,
  });
  try {
    const webhook = process.env.INQUIRY_WEBHOOK_URL;
    if (webhook) {
      if (new URL(webhook).protocol !== "https:") return fail(503);
      const result = await fetch(webhook, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (!result.ok) return fail(502);
    } else {
      const storage = process.env.DATA_DIR;
      const directory = path.resolve(
        /*turbopackIgnore: true*/ process.env.INQUIRY_DIR ||
          (storage ? path.join(storage, "zlynx-inquiries") : ".data"),
      );
      const publicRoot = path.resolve(process.cwd(), "public");
      if (
        directory === publicRoot ||
        directory.startsWith(publicRoot + path.sep)
      )
        return fail(503);
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await appendFile(path.join(directory, "inquiries.ndjson"), body + "\n", {
        mode: 0o600,
      });
    }
    return Response.json({ ok: true });
  } catch {
    return fail(503);
  }
}

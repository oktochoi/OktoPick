import { revalidateArticlePages } from "@/lib/articles/revalidate";
import { isAuthorizedWebhook } from "@/lib/webhooks/auth";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractSlug(body: unknown): string | null {
  if (!isRecord(body)) return null;

  if (typeof body.slug === "string") return body.slug;

  const record = body.record;
  if (isRecord(record) && typeof record.slug === "string") {
    return record.slug;
  }

  return null;
}

function extractStatus(body: unknown): string | null {
  if (!isRecord(body)) return null;

  if (typeof body.status === "string") return body.status;

  const record = body.record;
  if (isRecord(record) && typeof record.status === "string") {
    return record.status;
  }

  return null;
}

export async function POST(request: Request) {
  if (!isAuthorizedWebhook(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const slug = extractSlug(body);
  if (!slug) {
    return Response.json({ error: "Missing slug" }, { status: 400 });
  }

  const status = extractStatus(body);
  if (status && status !== "approved") {
    return Response.json({ ok: true, skipped: true, reason: "not approved" });
  }

  try {
    await revalidateArticlePages(slug);
    return Response.json({ ok: true, slug });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}

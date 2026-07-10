import { parseArticlePayload, upsertArticle } from "@/lib/articles/ingest";
import { revalidateArticlePages } from "@/lib/articles/revalidate";
import { isAuthorizedWebhook } from "@/lib/webhooks/auth";

export async function POST(request: Request) {
  if (!isAuthorizedWebhook(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return Response.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const article = parseArticlePayload(body);
  if (!article) {
    return Response.json({ error: "Invalid article payload" }, { status: 400 });
  }

  if (article.status !== "approved") {
    return Response.json({ error: "Only approved articles are accepted" }, { status: 400 });
  }

  try {
    await upsertArticle(article);
    await revalidateArticlePages(article.slug);
    return Response.json({ ok: true, slug: article.slug });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}

import { timingSafeEqual } from "crypto";

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function getWebhookSecret(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);

  const header = request.headers.get("x-webhook-secret");
  if (header) return header;

  return new URL(request.url).searchParams.get("secret");
}

export function isAuthorizedWebhook(request: Request): boolean {
  const secret = process.env.ARTICLE_WEBHOOK_SECRET;
  if (!secret) return false;

  const provided = getWebhookSecret(request);
  if (!provided) return false;

  return safeEqual(provided, secret);
}

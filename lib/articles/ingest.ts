import type { Article, ArticleStatus, ContentBlock, RelatedArticleSummary, Source } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabase/client";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isArticleStatus(value: unknown): value is ArticleStatus {
  return value === "approved" || value === "draft" || value === "archived";
}

function isContentBlocks(value: unknown): value is ContentBlock[] {
  return Array.isArray(value);
}

function isSources(value: unknown): value is Source[] {
  return Array.isArray(value);
}

function isRelatedArticles(value: unknown): value is RelatedArticleSummary[] {
  return Array.isArray(value);
}

export function parseArticlePayload(body: unknown): Article | null {
  if (!isRecord(body)) return null;

  const {
    title,
    slug,
    summary,
    core_question,
    seo_title,
    seo_description,
    keywords,
    topic_path,
    published_at,
    updated_at,
    toc,
    content_blocks,
    sources,
    related_articles,
    status,
  } = body;

  if (
    !isString(title) ||
    !isString(slug) ||
    !isString(summary) ||
    !isString(core_question) ||
    !isString(published_at) ||
    !isContentBlocks(content_blocks) ||
    !isArticleStatus(status)
  ) {
    return null;
  }

  return {
    title,
    slug,
    summary,
    core_question,
    seo_title: isString(seo_title) ? seo_title : "",
    seo_description: isString(seo_description) ? seo_description : "",
    keywords: isStringArray(keywords) ? keywords : [],
    topic_path: isStringArray(topic_path) ? topic_path : [],
    published_at,
    updated_at: updated_at === null || isString(updated_at) ? updated_at : null,
    toc: isStringArray(toc) ? toc : [],
    content_blocks,
    sources: isSources(sources) ? sources : [],
    related_articles: isRelatedArticles(related_articles) ? related_articles : [],
    status,
  };
}

export async function upsertArticle(article: Article): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("articles")
    .upsert(article, { onConflict: "slug" });

  if (error) {
    throw new Error(`Supabase article 저장 실패: ${error.message}`);
  }
}

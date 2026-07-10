import { unstable_cache } from "next/cache";
import type { Article } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { ContentRepository } from "./types";
import { blockRichness, byPublishedAtDesc, topicPathPrefixMatches } from "./shared";
import {
  ARTICLES_CACHE_REVALIDATE_SECONDS,
  ARTICLES_CACHE_TAG,
} from "./article-cache";
import {
  getAllTopicsSync,
  getChildTopicsSync,
  getGrowingTopicsSync,
  getTopicBySlugSync,
  getTopicNamePathSync,
  getTopicPathSync,
  resolveTopicBreadcrumbSync,
} from "./topics";

async function fetchApprovedArticlesFromDb(): Promise<Article[]> {
  const { data, error } = await getSupabaseClient()
    .from("articles")
    .select("*")
    .eq("status", "approved");
  if (error) throw new Error(`Supabase articles 조회 실패: ${error.message}`);
  return (data ?? []) as Article[];
}

const getCachedApprovedArticles = unstable_cache(
  fetchApprovedArticlesFromDb,
  ["approved-articles"],
  {
    tags: [ARTICLES_CACHE_TAG],
    revalidate: ARTICLES_CACHE_REVALIDATE_SECONDS,
  },
);

async function fetchApprovedArticles(): Promise<Article[]> {
  return getCachedApprovedArticles();
}

async function fetchArticleBySlugFromDb(slug: string): Promise<Article | null> {
  const { data, error } = await getSupabaseClient()
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw new Error(`Supabase article 조회 실패: ${error.message}`);
  return (data as Article) ?? null;
}

async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  return unstable_cache(
    () => fetchArticleBySlugFromDb(slug),
    ["article-by-slug", slug],
    {
      tags: [ARTICLES_CACHE_TAG],
      revalidate: ARTICLES_CACHE_REVALIDATE_SECONDS,
    },
  )();
}

export const supabaseRepository: ContentRepository = {
  async getFeaturedArticle() {
    const approved = await fetchApprovedArticles();
    if (approved.length === 0) return null;
    return [...approved].sort(
      (a, b) => blockRichness(b.content_blocks) - blockRichness(a.content_blocks),
    )[0];
  },

  async getLatestArticles(limit = 6) {
    const approved = await fetchApprovedArticles();
    return approved.sort(byPublishedAtDesc).slice(0, limit);
  },

  async getGrowingTopics() {
    return getGrowingTopicsSync();
  },

  async getAllTopics() {
    return getAllTopicsSync();
  },

  async getTopicBySlug(slug) {
    return getTopicBySlugSync(slug);
  },

  async getChildTopics(parentSlug) {
    return getChildTopicsSync(parentSlug);
  },

  async getTopicPath(slug) {
    return getTopicPathSync(slug);
  },

  async getArticlesByTopic(topicSlug) {
    const namePath = getTopicNamePathSync(topicSlug);
    if (namePath.length === 0) return [];
    const approved = await fetchApprovedArticles();
    return approved
      .filter((article) => topicPathPrefixMatches(article.topic_path, namePath))
      .sort(byPublishedAtDesc);
  },

  async getArticleBySlug(slug) {
    return fetchArticleBySlug(slug);
  },

  async getAllArticles() {
    const approved = await fetchApprovedArticles();
    return approved.sort(byPublishedAtDesc);
  },

  async resolveTopicBreadcrumb(topicPath) {
    return resolveTopicBreadcrumbSync(topicPath);
  },
};

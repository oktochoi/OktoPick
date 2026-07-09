import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Article } from "@/lib/types";
import type { ContentRepository } from "./types";
import { arraysEqual, blockRichness, byPublishedAtDesc } from "./shared";
import {
  getAllTopicsSync,
  getChildTopicsSync,
  getGrowingTopicsSync,
  getTopicBySlugSync,
  getTopicNamePathSync,
  getTopicPathSync,
  resolveTopicBreadcrumbSync,
} from "./topics";

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL / SUPABASE_SECRET_KEY 환경 변수가 필요합니다 (.env.local 확인).",
    );
  }

  client = createClient(url, key);
  return client;
}

async function fetchApprovedArticles(): Promise<Article[]> {
  const { data, error } = await getClient().from("articles").select("*").eq("status", "approved");
  if (error) throw new Error(`Supabase articles 조회 실패: ${error.message}`);
  return (data ?? []) as Article[];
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
      .filter((article) => arraysEqual(article.topic_path, namePath))
      .sort(byPublishedAtDesc);
  },

  async getArticleBySlug(slug) {
    const { data, error } = await getClient()
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    if (error) throw new Error(`Supabase article 조회 실패: ${error.message}`);
    return (data as Article) ?? null;
  },

  async getAllArticles() {
    const approved = await fetchApprovedArticles();
    return approved.sort(byPublishedAtDesc);
  },

  async resolveTopicBreadcrumb(topicPath) {
    return resolveTopicBreadcrumbSync(topicPath);
  },
};

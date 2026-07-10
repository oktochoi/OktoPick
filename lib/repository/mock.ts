import type { Article } from "@/lib/types";
import type { ContentRepository } from "./types";
import { articles } from "./mock-data";
import { blockRichness, byPublishedAtDesc, topicPathPrefixMatches } from "./shared";
import {
  getAllTopicsSync,
  getChildTopicsSync,
  getGrowingTopicsSync,
  getTopicBySlugSync,
  getTopicNamePathSync,
  getTopicPathSync,
  resolveTopicBreadcrumbSync,
} from "./topics";

function approvedOnly(list: Article[]): Article[] {
  return list.filter((article) => article.status === "approved");
}

export const mockRepository: ContentRepository = {
  async getFeaturedArticle() {
    const approved = approvedOnly(articles);
    if (approved.length === 0) return null;
    return [...approved].sort(
      (a, b) => blockRichness(b.content_blocks) - blockRichness(a.content_blocks),
    )[0];
  },

  async getLatestArticles(limit = 6) {
    return approvedOnly(articles).sort(byPublishedAtDesc).slice(0, limit);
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
    return approvedOnly(articles)
      .filter((article) => topicPathPrefixMatches(article.topic_path, namePath))
      .sort(byPublishedAtDesc);
  },

  async getArticleBySlug(slug) {
    return (
      articles.find((article) => article.slug === slug && article.status === "approved") ?? null
    );
  },

  async getAllArticles() {
    return approvedOnly(articles);
  },

  async resolveTopicBreadcrumb(topicPath) {
    return resolveTopicBreadcrumbSync(topicPath);
  },
};

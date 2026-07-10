import type { MetadataRoute } from "next";
import { repository } from "@/lib/repository";

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [topics, articles] = await Promise.all([
    repository.getAllTopics(),
    repository.getAllArticles(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = ["/", "/topics", "/about"].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));

  const topicRoutes: MetadataRoute.Sitemap = topics.map((topic) => ({
    url: `${SITE_URL}/topics/${topic.slug}`,
    lastModified: new Date(),
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: new Date(article.updated_at ?? article.published_at),
  }));

  return [...staticRoutes, ...topicRoutes, ...articleRoutes];
}

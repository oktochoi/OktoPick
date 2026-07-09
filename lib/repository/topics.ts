import type { Topic } from "@/lib/types";
import type { BreadcrumbItem } from "@/components/topic/TopicBreadcrumb";
import { topics } from "./mock-data";

/**
 * Topic(사이트 IA)은 외부 AI 파이프라인이 아니라 이 사이트 자신이 정의하는 구조라
 * Article과 달리 DB 연동 여부와 무관하게 계속 이 정적 배열을 사용한다.
 */

export function getAllTopicsSync(): Topic[] {
  return topics;
}

export function getGrowingTopicsSync(): Topic[] {
  return topics.filter((topic) => topic.status === "growing");
}

export function getTopicBySlugSync(slug: string): Topic | null {
  return topics.find((topic) => topic.slug === slug) ?? null;
}

export function getChildTopicsSync(parentSlug: string): Topic[] {
  return topics.filter((topic) => topic.parentSlug === parentSlug);
}

export function getTopicPathSync(slug: string): Topic[] {
  const path: Topic[] = [];
  let current = topics.find((topic) => topic.slug === slug) ?? null;
  while (current) {
    path.unshift(current);
    const parentSlug: string | null = current.parentSlug;
    current = parentSlug ? topics.find((topic) => topic.slug === parentSlug) ?? null : null;
  }
  return path;
}

export function getTopicNamePathSync(slug: string): string[] {
  return getTopicPathSync(slug).map((topic) => topic.name);
}

export function resolveTopicBreadcrumbSync(topicPath: string[]): BreadcrumbItem[] {
  return topicPath.map((name) => {
    const topic = topics.find((t) => t.name === name);
    return topic ? { name: topic.name, href: `/topics/${topic.slug}` } : { name };
  });
}

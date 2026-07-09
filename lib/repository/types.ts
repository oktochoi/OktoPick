import type { Article, Topic } from "@/lib/types";
import type { BreadcrumbItem } from "@/components/topic/TopicBreadcrumb";

/**
 * 페이지/컴포넌트가 의존하는 데이터 접근 계약.
 * mock(로컬 배열)과 supabase(실제 DB) 두 구현체가 이 인터페이스를 공유하며,
 * `index.ts`에서 어떤 구현체를 쓸지만 결정한다 — 페이지 코드는 바뀌지 않는다.
 *
 * 모든 Article 조회 함수는 status: "approved"인 Article만 반환한다.
 * 네트워크 호출이 포함될 수 있으므로 전부 Promise를 반환한다.
 */
export interface ContentRepository {
  getFeaturedArticle(): Promise<Article | null>;
  getLatestArticles(limit?: number): Promise<Article[]>;
  getGrowingTopics(): Promise<Topic[]>;
  getAllTopics(): Promise<Topic[]>;
  getTopicBySlug(slug: string): Promise<Topic | null>;
  getChildTopics(parentSlug: string): Promise<Topic[]>;
  /** 최상위 Topic부터 현재 Topic까지의 경로 (breadcrumb용) */
  getTopicPath(slug: string): Promise<Topic[]>;
  /** Article.topic_path(이름 배열)를 Topic 경로와 매칭해 해당 Topic 아래의 Article만 반환 */
  getArticlesByTopic(topicSlug: string): Promise<Article[]>;
  getArticleBySlug(slug: string): Promise<Article | null>;
  getAllArticles(): Promise<Article[]>;
  /**
   * Article의 topic_path(이름 배열)를 breadcrumb 아이템으로 변환한다.
   * 이름이 실제 Topic과 매칭되면 링크를, 매칭되지 않으면 텍스트만 반환한다.
   */
  resolveTopicBreadcrumb(topicPath: string[]): Promise<BreadcrumbItem[]>;
}

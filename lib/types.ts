// Topic 엔티티 — Article 데이터 계약과 별개로 유지되는 사이트 내부 지식 구조.
export type TopicStatus = "active" | "growing";

export interface Topic {
  id: string;
  slug: string;
  name: string;
  /** 부모 Topic의 slug. 대주제(최상위)는 null. */
  parentSlug: string | null;
  description: string;
  status: TopicStatus;
}

// ---------------------------------------------------------------------------
// Public Article Data Contract — 외부 시스템이 DB에 저장하는 형식과 동일한 필드명(snake_case)을 쓴다.
// ---------------------------------------------------------------------------

export interface H2Block {
  type: "h2";
  text: string;
}

export interface H3Block {
  type: "h3";
  text: string;
}

export interface ParagraphBlock {
  type: "paragraph";
  text: string;
}

export interface UnorderedListBlock {
  type: "ul";
  items: string[];
}

export interface OrderedListBlock {
  type: "ol";
  items: string[];
}

export interface TableBlock {
  type: "table";
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface CodeBlock {
  type: "code";
  language: string;
  code: string;
}

export interface QuoteBlock {
  type: "quote";
  text: string;
  /** 출처명. 없으면 빈 문자열 — 렌더링 시 출처 표시를 생략한다. */
  source: string;
}

export type CalloutVariant = "summary" | "note" | "warning";

export interface CalloutBlock {
  type: "callout";
  variant: CalloutVariant;
  title: string;
  text: string;
}

export interface DividerBlock {
  type: "divider";
}

export type ContentBlock =
  | H2Block
  | H3Block
  | ParagraphBlock
  | UnorderedListBlock
  | OrderedListBlock
  | TableBlock
  | CodeBlock
  | QuoteBlock
  | CalloutBlock
  | DividerBlock;

export interface Source {
  title: string;
  url: string;
  publisher: string;
  /** ISO 날짜 문자열(YYYY-MM-DD). 없으면 null. */
  accessed_at: string | null;
}

export interface RelatedArticleSummary {
  title: string;
  slug: string;
  summary: string;
  topic_path: string[];
}

/**
 * 현재는 "approved"만 공개 렌더링 대상이다.
 * draft/archived 등 다른 상태는 저장은 되지만 프론트엔드에서 걸러진다.
 */
export type ArticleStatus = "approved" | "draft" | "archived";

export interface Article {
  title: string;
  slug: string;
  summary: string;
  core_question: string;
  seo_title: string;
  seo_description: string;
  keywords: string[];
  /** Article이 속한 Topic 계층의 이름 목록. 예: ["IT", "AI", "로컬 LLM"] */
  topic_path: string[];
  /** ISO 8601 문자열 */
  published_at: string;
  /** ISO 8601 문자열. 최초 발행 시 null 가능. */
  updated_at: string | null;
  /** 본문 H2 목차. content_blocks의 h2와 일치해야 한다. */
  toc: string[];
  content_blocks: ContentBlock[];
  sources: Source[];
  related_articles: RelatedArticleSummary[];
  status: ArticleStatus;
}

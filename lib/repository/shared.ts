import type { Article, ContentBlock } from "@/lib/types";

export function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

export function byPublishedAtDesc(a: Article, b: Article): number {
  return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
}

/** "대표 Article" 선정에 쓰는 콘텐츠 분량 추정치. 별도 DB 플래그 없이 계산한다. */
export function blockRichness(blocks: ContentBlock[]): number {
  return blocks.reduce((total, block) => {
    switch (block.type) {
      case "paragraph":
      case "h2":
      case "h3":
        return total + block.text.length;
      case "ul":
      case "ol":
        return total + block.items.join("").length;
      case "table":
        return total + block.rows.flat().join("").length;
      case "code":
        return total + block.code.length;
      case "quote":
        return total + block.text.length;
      case "callout":
        return total + block.text.length;
      default:
        return total;
    }
  }, 0);
}

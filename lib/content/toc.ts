import type { ContentBlock } from "@/lib/types";

export interface TocEntry {
  id: string;
  text: string;
}

/**
 * 헤딩 텍스트로 안정적인 anchor id를 만든다. 한글을 그대로 유지한다 —
 * HTML id/URL fragment는 공백 이외의 유니코드 문자를 허용하므로 로마자로 변환할 필요가 없다.
 */
export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * content_blocks의 h2만을 기준으로 목차를 만든다 (toc 규칙 — h2와 반드시 일치).
 * 중복 제목은 -2, -3 접미사로 구분해 id 충돌을 막는다.
 */
export function extractToc(blocks: ContentBlock[]): TocEntry[] {
  const seen = new Map<string, number>();
  const entries: TocEntry[] = [];

  for (const block of blocks) {
    if (block.type !== "h2") continue;

    const base = slugifyHeading(block.text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;

    entries.push({ id, text: block.text });
  }

  return entries;
}

import Link from "next/link";
import { formatDate } from "@/lib/format";

export function ArticleCard({
  slug,
  title,
  summary,
  publishedAt,
}: {
  slug: string;
  title: string;
  summary: string;
  /** 없으면 날짜 줄을 표시하지 않는다 (예: related_articles는 날짜 정보가 없다). */
  publishedAt?: string;
}) {
  return (
    <Link
      href={`/articles/${slug}`}
      className="group -ml-4 block border-b border-border border-l-2 border-l-transparent py-6 pl-4 transition-colors first:pt-0 last:border-b-0 hover:border-l-accent"
    >
      {publishedAt && <p className="text-xs text-muted">{formatDate(publishedAt)}</p>}
      <h3 className="mt-2 text-lg leading-snug font-medium text-foreground group-hover:text-accent">
        {title}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{summary}</p>
    </Link>
  );
}

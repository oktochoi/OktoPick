import Link from "next/link";
import type { Topic } from "@/lib/types";

export function TopicCard({
  topic,
  articleCount,
}: {
  topic: Topic;
  articleCount?: number;
}) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="block border border-border bg-card p-5 shadow-sm transition-colors hover:border-accent"
    >
      <p className="font-serif text-base font-medium text-foreground">{topic.name}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{topic.description}</p>
      {typeof articleCount === "number" && (
        <p className="mt-3 text-xs text-muted">Article {articleCount}건</p>
      )}
    </Link>
  );
}

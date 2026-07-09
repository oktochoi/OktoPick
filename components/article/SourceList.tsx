import { Eyebrow } from "@/components/ui/Eyebrow";
import { formatDate } from "@/lib/format";
import type { Source } from "@/lib/types";

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;

  return (
    <section aria-label="출처" className="mt-16 border-t-2 border-accent pt-8">
      <Eyebrow as="h2">출처</Eyebrow>
      <ol className="mt-4 space-y-3 text-sm">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-words text-accent underline underline-offset-2 hover:opacity-80"
            >
              {source.title}
            </a>
            <span className="text-muted">
              {source.publisher && ` · ${source.publisher}`}
              {source.accessed_at && ` · 확인 ${formatDate(source.accessed_at)}`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

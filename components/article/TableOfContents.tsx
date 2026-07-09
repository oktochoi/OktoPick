import { Eyebrow } from "@/components/ui/Eyebrow";
import type { TocEntry } from "@/lib/content/toc";

const MIN_HEADINGS_FOR_TOC = 3;

export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  if (entries.length < MIN_HEADINGS_FOR_TOC) return null;

  return (
    <nav aria-label="목차" className="border border-border bg-card p-5 shadow-sm">
      <Eyebrow>목차</Eyebrow>
      <ol className="mt-4 space-y-2 text-sm">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a href={`#${entry.id}`} className="text-muted hover:text-accent">
              {entry.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

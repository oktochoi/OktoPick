import type { ContentBlock, CalloutVariant } from "@/lib/types";
import type { TocEntry } from "@/lib/content/toc";

const CALLOUT_STYLES: Record<CalloutVariant, { border: string; label: string }> = {
  summary: { border: "border-l-accent", label: "text-accent" },
  warning: { border: "border-l-foreground", label: "text-foreground" },
  note: { border: "border-l-border", label: "text-muted" },
};

function renderBlock(block: ContentBlock, key: number, h2Id: string | undefined) {
  switch (block.type) {
    case "h2":
      return (
        <h2
          key={key}
          id={h2Id}
          className="mt-12 font-serif text-2xl leading-snug font-bold text-foreground first:mt-0"
          style={{ scrollMarginTop: "5rem" }}
        >
          {block.text}
        </h2>
      );

    case "h3":
      return (
        <h3 key={key} className="mt-8 text-xl leading-snug font-semibold text-foreground">
          {block.text}
        </h3>
      );

    case "paragraph":
      return (
        <p key={key} className="text-base leading-[1.9] text-foreground">
          {block.text}
        </p>
      );

    case "ul":
      return (
        <ul key={key} className="list-disc space-y-2 pl-6 text-base leading-[1.8] text-foreground">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );

    case "ol":
      return (
        <ol key={key} className="list-decimal space-y-2 pl-6 text-base leading-[1.8] text-foreground">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      );

    case "table":
      return (
        <div key={key} className="overflow-x-auto border border-border">
          <table className="w-full min-w-full border-collapse text-sm">
            {block.caption && (
              <caption className="border-b border-border bg-surface px-3 py-2 text-left text-xs text-muted">
                {block.caption}
              </caption>
            )}
            <thead>
              <tr>
                {block.columns.map((col) => (
                  <th
                    key={col}
                    className="border-b border-border px-3 py-2 text-left font-semibold whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="border-b border-border px-3 py-2 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "code":
      return (
        <div key={key} className="border border-border bg-surface">
          {block.language && (
            <div className="border-b border-border px-4 py-1.5 text-xs tracking-wide text-muted uppercase">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case "quote":
      return (
        <blockquote key={key} className="border-l-4 border-border pl-5 text-muted italic">
          <p>{block.text}</p>
          {block.source && <cite className="mt-2 block text-sm not-italic">— {block.source}</cite>}
        </blockquote>
      );

    case "callout": {
      const style = CALLOUT_STYLES[block.variant];
      return (
        <div key={key} className={`border border-border border-l-4 bg-surface p-4 ${style.border}`}>
          <p className={`mb-2 text-xs font-bold tracking-wide uppercase ${style.label}`}>{block.title}</p>
          <p className="text-foreground">{block.text}</p>
        </div>
      );
    }

    case "divider":
      return <hr key={key} className="mx-auto h-px w-12 border-0 bg-border" />;

    default: {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[ArticleRenderer] 알 수 없는 content block type을 건너뜁니다: ${String(
            (block as { type?: unknown }).type,
          )}`,
        );
      }
      return null;
    }
  }
}

export function ArticleRenderer({
  blocks,
  tocEntries,
}: {
  blocks: ContentBlock[];
  tocEntries: TocEntry[];
}) {
  let h2Index = 0;

  return (
    <div className="space-y-6">
      {blocks.map((block, i) => {
        const h2Id = block.type === "h2" ? tocEntries[h2Index++]?.id : undefined;
        return renderBlock(block, i, h2Id);
      })}
    </div>
  );
}

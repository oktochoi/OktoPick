import Link from "next/link";

export interface BreadcrumbItem {
  name: string;
  /** 없으면 링크 없이 텍스트로만 표시한다 (예: 매칭되는 Topic을 찾지 못한 경우). */
  href?: string;
}

export function TopicBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/topics" className="hover:text-foreground">
            Topics
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            {index === items.length - 1 || !item.href ? (
              <span className={index === items.length - 1 ? "text-foreground" : undefined}>
                {item.name}
              </span>
            ) : (
              <Link href={item.href} className="hover:text-foreground">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

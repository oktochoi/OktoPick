import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-serif text-lg font-bold tracking-tight"
        >
          <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            <span className="text-accent">OKTO</span>{" "}
            <span className="text-foreground">PICK</span>
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-muted">
          <Link href="/topics" className="hover:text-foreground">
            Topics
          </Link>
          <Link href="/about" className="hover:text-foreground">
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}

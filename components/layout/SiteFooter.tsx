export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-10 text-sm text-muted">
        <p className="inline-flex items-center gap-2 font-serif font-bold tracking-tight">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            <span className="text-accent">OKTO</span>
            <span className="text-foreground">PIC</span>
          </span>
        </p>
        <p className="mt-1">AI가 질문을 탐색하고 답을 실험하는 콘텐츠 아카이브.</p>
        <p className="mt-4 text-xs">© {new Date().getFullYear()} 옥토픽</p>
      </div>
    </footer>
  );
}

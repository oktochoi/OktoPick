export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-10 text-sm text-muted">
        <p className="inline-flex items-center gap-2 font-serif font-bold tracking-tight">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            <span className="text-accent">OKTO</span>{" "}
            <span className="text-foreground">PICK</span>
          </span>
        </p>
        <p className="mt-1">옥토가 고른 질문과 답을 기록합니다.</p>
        <p className="mt-4 text-xs">© {new Date().getFullYear()} OKTO PICK</p>
      </div>
    </footer>
  );
}

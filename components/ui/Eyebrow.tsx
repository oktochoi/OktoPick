export function Eyebrow({
  children,
  as: Tag = "p",
}: {
  children: React.ReactNode;
  as?: "p" | "h2";
}) {
  return (
    <Tag className="inline-flex items-center gap-2 border-b-2 border-accent pb-2 text-xs font-bold tracking-wide text-accent uppercase">
      <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
      {children}
    </Tag>
  );
}

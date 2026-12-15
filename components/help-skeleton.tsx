export function HelpSkeleton() {
  return (
    <section
      className="rounded-card border border-line bg-surface p-6 shadow-card"
      aria-busy="true"
      aria-label="Загрузка контактов"
      role="status"
    >
      <span className="sr-only">Загружаем контакты отеля</span>
      <div className="h-6 w-1/2 animate-pulse rounded-control bg-muted" />
      <div className="mt-5 h-4 w-1/3 animate-pulse rounded-control bg-muted" />
      <div className="mt-4 flex flex-col gap-2">
        <div className="h-4 w-2/3 animate-pulse rounded-control bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded-control bg-muted" />
        <div className="h-4 w-3/5 animate-pulse rounded-control bg-muted" />
      </div>
    </section>
  );
}

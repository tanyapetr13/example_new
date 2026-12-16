/** Скелетон карточки контактов на экране «Помощь». */
export function HelpSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка контактов"
      className="rounded-card bg-surface px-5 pt-4 pb-4.5 shadow-card"
      role="status"
    >
      <span className="sr-only">Загружаем контакты отеля</span>
      <div className="h-6 w-1/2 animate-pulse rounded-control bg-muted" />
      <div className="mt-5 flex flex-col gap-4">
        <div className="h-5 w-2/5 animate-pulse rounded-control bg-muted" />
        <div className="h-5 w-1/2 animate-pulse rounded-control bg-muted" />
        <div className="h-5 w-3/5 animate-pulse rounded-control bg-muted" />
      </div>
    </section>
  );
}

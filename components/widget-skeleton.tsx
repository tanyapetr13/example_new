/** Скелетон карточки-виджета на экране блокировки. */
export function WidgetSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка брони"
      className="rounded-widget bg-widget px-5 pt-4 shadow-widget"
      role="status"
    >
      <span className="sr-only">Загружаем бронь</span>
      <div className="mx-auto h-6 w-1/2 animate-pulse rounded-control bg-surface/70" />
      <div className="mt-8 grid grid-cols-2 gap-1.5">
        <div className="h-25.5 animate-pulse rounded-tile bg-primary/40" />
        <div className="h-25.5 animate-pulse rounded-tile bg-primary/40" />
      </div>
      <div className="mx-auto mt-5 h-4 w-2/3 animate-pulse rounded-control bg-surface/70" />
      <div className="mx-auto mt-2 h-3.5 w-1/2 animate-pulse rounded-control bg-surface/70" />
      <div className="mt-2 h-5.25 animate-pulse rounded-pill bg-surface/70" />
      <div className="mx-auto mt-8 h-4 w-1/3 animate-pulse rounded-control bg-surface/70" />
      <div className="mt-2 h-11.25 animate-pulse rounded-pill bg-surface/70" />
    </section>
  );
}

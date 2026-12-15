export function BookingSkeleton() {
  return (
    <section
      className="rounded-card border border-line bg-surface p-6 shadow-card"
      aria-busy="true"
      aria-label="Загрузка брони"
      role="status"
    >
      <span className="sr-only">Загружаем бронь</span>
      <div className="mx-auto h-6 w-1/2 animate-pulse rounded-control bg-muted" />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="h-24 animate-pulse rounded-card bg-muted" />
        <div className="h-24 animate-pulse rounded-card bg-muted" />
      </div>
      <div className="mx-auto mt-5 h-4 w-2/3 animate-pulse rounded-control bg-muted" />
      <div className="mx-auto mt-2 h-3 w-1/2 animate-pulse rounded-control bg-muted" />
      <div className="mt-3 h-2 animate-pulse rounded-pill bg-muted" />
    </section>
  );
}

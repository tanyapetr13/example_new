import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";
import { TabBar, type TabId } from "@/components/tab-bar";

interface AppShellProps {
  children: ReactNode;
  /** Активный пункт нижней панели; без него панель не показывается. */
  tab?: TabId;
  className?: string;
}

/**
 * Каркас экрана гостя: колонка шириной с телефон, контент и нижняя панель,
 * прижатая к нижнему краю окна.
 */
export function AppShell({ children, tab, className }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <div
        className={`mx-auto flex min-h-dvh w-full max-w-app flex-1 flex-col ${className ?? ""}`}
      >
        <div className="flex-1">{children}</div>
        {tab ? <TabBar active={tab} /> : null}
      </div>
    </div>
  );
}

/** Шапка внутреннего экрана: стрелка назад и заголовок. */
export function ScreenHeader({
  backHref,
  backLabel,
  title,
}: {
  backHref: string;
  backLabel: string;
  title: string;
}) {
  return (
    <div className="flex items-center pl-1.5 pt-18">
      <Link
        aria-label={backLabel}
        className="flex h-8 w-8 items-center justify-center text-ink"
        href={backHref}
      >
        <ChevronLeftIcon className="h-8 w-4" />
      </Link>
      <h1 className="mt-1 ml-10 text-section font-medium text-ink">{title}</h1>
    </div>
  );
}

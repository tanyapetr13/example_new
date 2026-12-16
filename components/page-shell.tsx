import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
  wide?: boolean;
  compact?: boolean;
  account?: ReactNode;
  children: ReactNode;
}

/** Каркас служебных экранов: вход, профиль администратора, формы брони. */
export function PageShell({
  title,
  eyebrow,
  backHref,
  backLabel = "Назад",
  wide = false,
  compact = false,
  account,
  children,
}: PageShellProps) {
  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full flex-col px-page py-6",
        wide ? "max-w-md md:max-w-2xl lg:max-w-5xl" : "max-w-md md:max-w-2xl",
      )}
    >
      {account ? <div className="mb-3 flex justify-end">{account}</div> : null}

      {compact && backHref ? (
        <div className="flex items-center gap-4">
          <Link
            aria-label={backLabel}
            className="text-section text-ink"
            href={backHref}
          >
            ←
          </Link>
          <h1 className="text-section font-medium">{title}</h1>
        </div>
      ) : (
        <>
          {backHref ? (
            <Link
              className="text-caption text-quiet underline"
              href={backHref}
            >
              ← {backLabel}
            </Link>
          ) : eyebrow ? (
            <p className="text-caption text-quiet">{eyebrow}</p>
          ) : null}

          <h1 className="mt-1 text-screen-title font-semibold text-accent">
            {title}
          </h1>
        </>
      )}
      <div className="mt-8 flex-1">{children}</div>
    </main>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
  wide?: boolean;
  children: ReactNode;
}

export function PageShell({
  title,
  eyebrow,
  backHref,
  backLabel = "Назад",
  wide = false,
  children,
}: PageShellProps) {
  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full flex-col px-page py-page",
        wide ? "max-w-md md:max-w-2xl lg:max-w-5xl" : "max-w-md md:max-w-2xl",
      )}
    >
      {backHref ? (
        <Link className="text-caption text-secondary underline" href={backHref}>
          ← {backLabel}
        </Link>
      ) : eyebrow ? (
        <p className="text-caption text-secondary">{eyebrow}</p>
      ) : null}

      <h1 className="mt-1 text-display font-semibold">{title}</h1>
      <div className="mt-section flex-1">{children}</div>
    </main>
  );
}

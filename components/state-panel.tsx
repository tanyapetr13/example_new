import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StatePanelProps {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
  tone?: "neutral" | "danger";
}

/** Пустое и ошибочное состояния: карточка с заголовком, текстом и действием. */
export function StatePanel({
  title,
  description,
  actionHref,
  actionLabel,
  tone = "neutral",
}: StatePanelProps) {
  const isDanger = tone === "danger";
  const isExternal =
    actionHref.startsWith("mailto:") ||
    actionHref.startsWith("http") ||
    actionHref.startsWith("tel:");

  return (
    <section
      className={cn(
        "rounded-card bg-surface px-5 py-6 shadow-card",
        isDanger && "ring-1 ring-danger",
      )}
      role={isDanger ? "alert" : "status"}
    >
      <p
        className={cn(
          "text-caption font-semibold",
          isDanger ? "text-danger" : "text-quiet",
        )}
      >
        {isDanger ? "Ошибка" : "Пока пусто"}
      </p>
      <h2 className="mt-2 text-section font-medium text-ink">{title}</h2>
      <p className="mt-2 text-body text-quiet">{description}</p>
      <Button asChild className="mt-5">
        {isExternal ? (
          <a href={actionHref}>{actionLabel}</a>
        ) : (
          <Link href={actionHref}>{actionLabel}</Link>
        )}
      </Button>
    </section>
  );
}

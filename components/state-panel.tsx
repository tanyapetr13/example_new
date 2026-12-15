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

export function StatePanel({
  title,
  description,
  actionHref,
  actionLabel,
  tone = "neutral",
}: StatePanelProps) {
  const isDanger = tone === "danger";
  const isExternal =
    actionHref.startsWith("mailto:") || actionHref.startsWith("http");

  return (
    <section
      className={cn(
        "rounded-card border bg-surface p-6 shadow-card",
        isDanger ? "border-danger" : "border-line",
      )}
      role={isDanger ? "alert" : "status"}
    >
      <p
        className={cn(
          "text-caption font-semibold",
          isDanger ? "text-danger" : "text-secondary",
        )}
      >
        {isDanger ? "Ошибка" : "Пока пусто"}
      </p>
      <h2 className="mt-2 text-title font-heading font-bold">{title}</h2>
      <p className="mt-2 text-body text-secondary">{description}</p>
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

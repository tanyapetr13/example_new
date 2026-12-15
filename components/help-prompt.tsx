"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function HelpPrompt() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <p className="rounded-card border border-line bg-surface p-5 text-caption text-secondary shadow-card">
        Хорошо. Если планы изменятся, откройте{" "}
        <Link className="underline" href="/help">
          «Помощь»
        </Link>
        .
      </p>
    );
  }

  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card">
      <p className="text-center text-body">Нужна помощь?</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button asChild size="lg">
          <Link href="/help">Да</Link>
        </Button>
        <Button variant="outline" size="lg" onClick={() => setVisible(false)}>
          Нет
        </Button>
      </div>
    </section>
  );
}

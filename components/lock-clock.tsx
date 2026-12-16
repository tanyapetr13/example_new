"use client";

import { useEffect, useState } from "react";
import { HOTEL_TIME_ZONE } from "@/lib/datetime";

const formatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: HOTEL_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * Часы на экране блокировки: показывают время отеля и обновляются сами,
 * чтобы экран не «замирал» на времени загрузки страницы.
 */
export function LockClock({ initial }: { initial: string }) {
  const [time, setTime] = useState(initial);

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="text-center text-clock font-semibold text-on-primary">
      {time}
    </p>
  );
}

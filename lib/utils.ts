import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge не знает про собственные размеры шрифта из globals.css
 * и принимает `text-tab`, `text-action` и т. п. за цвета, выкидывая их.
 * Перечисляем токены явно, чтобы размеры и цвета не конфликтовали.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "clock",
            "lock-date",
            "widget-title",
            "tile-label",
            "tile-value",
            "widget-status",
            "widget-note",
            "widget-pct",
            "segment",
            "body",
            "caption",
            "screen-title",
            "section",
            "hotel",
            "contact",
            "action",
            "footnote",
            "question",
            "option",
            "link",
            "detail",
            "result",
            "tab",
          ],
        },
      ],
    },
  },
});

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values));
}

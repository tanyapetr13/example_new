import Link from "next/link";
import { HelpIcon, HomeIcon, ProfileIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type TabId = "booking" | "profile" | "help";

const TABS = [
  { id: "booking", href: "/", label: "бронь", Icon: HomeIcon },
  { id: "profile", href: "/profile", label: "профиль", Icon: ProfileIcon },
  { id: "help", href: "/help", label: "помощь", Icon: HelpIcon },
] as const;

/**
 * Нижняя панель: градиент, три пункта, активный пункт — белая пилюля,
 * которая поднимается к верхнему краю панели, как в макетах.
 */
export function TabBar({ active }: { active: TabId }) {
  return (
    <nav
      aria-label="Разделы приложения"
      className="nav-bar sticky bottom-0 z-20 mt-auto rounded-t-tab px-4 shadow-bar"
    >
      <ul className="grid h-21 grid-cols-3">
        {TABS.map(({ id, href, label, Icon }) => {
          const isActive = id === active;
          return (
            <li className="flex justify-center" key={id}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0 text-tab font-semibold",
                  isActive
                    ? "h-18 w-15 justify-end rounded-tab bg-surface pb-2 text-quiet shadow-card"
                    : "pt-4.75 text-on-primary",
                )}
                href={href}
              >
                <Icon className="h-8 w-8" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

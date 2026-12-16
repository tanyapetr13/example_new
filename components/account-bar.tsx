import { signOutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/types";

export function AccountBar({ profile }: { profile: Profile }) {
  const roleLabel = profile.role === "admin" ? "Администратор" : "Гость";

  return (
    <div className="flex items-center gap-3">
      <p className="text-caption text-quiet">
        {profile.full_name} · {roleLabel}
      </p>
      <form action={signOutAction}>
        <Button size="sm" type="submit" variant="ghost">
          Выйти
        </Button>
      </form>
    </div>
  );
}

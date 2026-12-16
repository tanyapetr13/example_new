import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageShell } from "@/components/page-shell";
import { StatePanel } from "@/components/state-panel";
import { Button } from "@/components/ui/button";
import { getAuthContext, type AuthContext } from "@/lib/supabase/server";
import { signOutAction } from "@/app/actions/auth";
import { redirect, unstable_rethrow } from "next/navigation";

export default async function ProfilePage() {
  let context: AuthContext | null = null;
  let authError: unknown = null;
  try {
    context = await getAuthContext();
  } catch (error) {
    unstable_rethrow(error);
    authError = error;
  }

  if (authError) {
    return (
      <PageShell backHref="/" backLabel="К брони" title="Профиль">
        <StatePanel
          actionHref="/profile"
          actionLabel="Повторить"
          description="Не удалось прочитать профиль. Проверьте соединение и попробуйте ещё раз."
          title="Профиль недоступен"
          tone="danger"
        />
      </PageShell>
    );
  }

  if (!context) redirect("/login");

  const { profile } = context;

  return (
    <AppShell tab="profile">
      <div className="px-page pb-10">
        <h1 className="pt-21 text-screen-title font-semibold text-accent">
          Профиль
        </h1>

        <section className="mt-11 rounded-card bg-surface px-5 py-5 shadow-card">
          <p className="text-caption text-quiet">Вы вошли как</p>
          <p className="mt-1 text-hotel font-medium text-ink">
            {profile.full_name}
          </p>
          <p className="mt-2 text-body text-quiet">
            {profile.role === "admin" ? "Администратор отеля" : "Гость отеля"}
          </p>
        </section>

        {profile.role === "admin" ? (
          <Button asChild className="mt-6 w-full" size="lg" variant="outline">
            <Link href="/bookings">Брони отеля</Link>
          </Button>
        ) : null}

        <form action={signOutAction}>
          <Button className="mt-3 w-full" size="lg" type="submit" variant="outline">
            Выйти
          </Button>
        </form>
      </div>
    </AppShell>
  );
}

import { redirect, unstable_rethrow } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { PageShell } from "@/components/page-shell";
import { firstParam } from "@/lib/screen-state";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthContext } from "@/lib/supabase/server";

type LoginPageProps = {
  searchParams: Promise<{ bye?: string | string[]; expired?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  if (configured) {
    let context = null;
    try {
      context = await getAuthContext();
    } catch (error) {
      unstable_rethrow(error);
      context = null;
    }
    if (context) redirect("/");
  }

  const notice =
    firstParam(params.bye) === "1"
      ? "Вы вышли из аккаунта."
      : firstParam(params.expired) === "1"
        ? "Сессия истекла. Войдите снова."
        : undefined;

  return (
    <PageShell eyebrow="Sunflower · приложение гостя" title="Вход">
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <LoginForm configured={configured} notice={notice} />
      </section>
    </PageShell>
  );
}

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { LoggingScreen } from "@/components/logging/LoggingScreen";
import { startFromPlan, repeatSession } from "@/lib/actions";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";

export default async function LogPage({
  searchParams,
}: {
  // Only `from=<sessionId>` selects a source explicitly; a user has exactly
  // one active planned workout (see getPlanned/startFromPlan in Task 5), so
  // there is no separate `plan=<id>` to disambiguate - omitting `from`
  // always means "start from my current plan".
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  const draft = from ? await repeatSession(from) : await startFromPlan();
  const lang = await getLang();
  const t = dict(lang);

  if (!draft) {
    // A real, expected state - not just a fresh (no-history) user: finishing
    // a plan deletes it (see finishWorkout), so every user eventually has no
    // current plan until a new one exists. A hard 404 here was a dead end
    // with no way back into the app - this must stay inside the shell.
    return (
      <AppShell header={<AppHeader title={t.record_btn} showBack />}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-muted">{t.no_plan}</p>
          <Link
            href="/log/manual"
            className="rounded-control bg-accent px-5 py-2.5 font-bold text-bg"
          >
            {t.manual_start}
          </Link>
          <Link href="/" className="text-sm text-muted underline">
            {t.tab_log}
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell header={<AppHeader title={t.record_btn} showBack />}>
      <div className="px-5 pt-1 text-center">
        <Link href="/log/manual" className="text-sm text-accent underline">
          {t.log_freely}
        </Link>
      </div>
      <LoggingScreen draft={draft} t={t} />
    </AppShell>
  );
}

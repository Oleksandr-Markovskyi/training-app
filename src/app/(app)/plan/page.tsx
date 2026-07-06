import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { PlanView } from "@/components/plan/PlanView";
import { RecommendationCard } from "@/components/plan/RecommendationCard";
import { getSessionUserId } from "@/lib/session";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";
import { getPlanned, getSessions } from "@/lib/queries";
import { recommendNextWorkout } from "@/lib/recommendation";
import { localDateString } from "@/lib/date";

export default async function PlanPage() {
  const userId = await getSessionUserId();
  const lang = await getLang();
  const t = dict(lang);
  const [planned, sessions] = await Promise.all([
    getPlanned(userId),
    getSessions(userId),
  ]);
  const rec = recommendNextWorkout(sessions, localDateString());

  return (
    <AppShell header={<AppHeader title={t.tab_plan} />} nav={<BottomNav />}>
      <div className="px-5 pt-1">
        <RecommendationCard rec={rec} lang={lang} t={t} />
      </div>
      {planned ? (
        <PlanView session={planned} lang={lang} t={t} />
      ) : (
        <div className="px-6 py-10 text-center text-muted">{t.no_plan}</div>
      )}
    </AppShell>
  );
}

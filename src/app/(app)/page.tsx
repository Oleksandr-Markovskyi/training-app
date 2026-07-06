import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { PlannedCard } from "@/components/journal/PlannedCard";
import { SessionCard } from "@/components/journal/SessionCard";
import { SavedToast } from "@/components/journal/SavedToast";
import { RecommendationCard } from "@/components/plan/RecommendationCard";
import { getSessionUserId } from "@/lib/session";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";
import { getPlanned, getSessions } from "@/lib/queries";
import { sessionSetCount, sessionTonnage } from "@/lib/analytics";
import { recommendNextWorkout } from "@/lib/recommendation";
import { localDateString } from "@/lib/date";

export default async function JournalPage() {
  const userId = await getSessionUserId();
  const lang = await getLang();
  const t = dict(lang);

  const [planned, sessions] = await Promise.all([
    getPlanned(userId),
    getSessions(userId),
  ]);

  return (
    <AppShell header={<AppHeader />} nav={<BottomNav />}>
      <Suspense>
        <SavedToast message={t.saved} />
      </Suspense>
      <div className="px-5 pb-[120px] pt-1">
        {planned ? (
          <>
            <div className="mb-3 mt-1.5 text-xs font-bold uppercase tracking-wide text-muted">
              {t.next_up}
            </div>
            <PlannedCard
              letter={planned.letter}
              date={planned.date}
              focus={planned.focus[lang]}
              exerciseCount={planned.exercises.length}
              setCount={sessionSetCount(planned)}
              plannedLabel={t.planned}
              exercisesLabel={t.exercises}
              setsLabel={t.sets}
            />
          </>
        ) : (
          <RecommendationCard
            rec={recommendNextWorkout(sessions, localDateString())}
            lang={lang}
            t={t}
          />
        )}

        <div className="mb-3 mt-1.5 text-xs font-bold uppercase tracking-wide text-muted">
          {t.history}
        </div>
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            id={session.id!}
            letter={session.letter}
            focus={session.focus[lang]}
            date={session.date}
            setCount={sessionSetCount(session)}
            tonnage={sessionTonnage(session)}
            weightLabel={
              session.bodyWeightKg != null
                ? `${session.bodyWeightKg} kg`
                : "-"
            }
            lang={lang}
            setsLabel={t.sets}
            volUnitLabel={t.vol_unit}
          />
        ))}
      </div>
    </AppShell>
  );
}

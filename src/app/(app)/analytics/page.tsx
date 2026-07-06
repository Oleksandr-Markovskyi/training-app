import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BodyweightCard } from "@/components/analytics/BodyweightCard";
import { VolumeByMuscle } from "@/components/analytics/VolumeByMuscle";
import { BalanceCard } from "@/components/analytics/BalanceCard";
import { OverloadCard } from "@/components/analytics/OverloadCard";
import { NutritionGrid } from "@/components/analytics/NutritionGrid";
import { RecoveryCard } from "@/components/analytics/RecoveryCard";
import { getSessionUserId } from "@/lib/session";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";
import { getSessions, getUserProfile } from "@/lib/queries";
import {
  volumeByMuscle,
  balance,
  progressiveOverload,
  bodyweightProgress,
  latestWithField,
} from "@/lib/analytics";

// Always shown (matches the design mockup); any other lift with 2+ data
// points is added alongside these (see Task 10 Key Decisions in the plan).
const FEATURED_LIFTS = ["Chest Press", "Leg Press", "Shoulder Press"];

export default async function AnalyticsPage() {
  const userId = await getSessionUserId();
  const lang = await getLang();
  const t = dict(lang);

  const [sessions, profile] = await Promise.all([
    getSessions(userId),
    getUserProfile(userId),
  ]);

  const volume = volumeByMuscle(sessions);
  const bodyBalance = balance(sessions);
  const bodyweight = bodyweightProgress(sessions, profile?.goalWeightKg ?? 0);

  const otherLifts = new Set<string>();
  for (const session of sessions) {
    for (const exercise of session.exercises) {
      if (!FEATURED_LIFTS.includes(exercise.name)) otherLifts.add(exercise.name);
    }
  }
  const overloadNames = [...FEATURED_LIFTS, ...otherLifts];
  const overload = overloadNames
    .map((name) => progressiveOverload(sessions, name))
    .filter((result) => result.points.length > 0)
    .filter(
      (result) =>
        FEATURED_LIFTS.includes(result.exerciseName) || result.delta !== null,
    );

  const nutrition = latestWithField(sessions, "nutrition");
  const recovery = latestWithField(sessions, "recovery");

  return (
    <AppShell header={<AppHeader title={t.tab_analytics} />} nav={<BottomNav />}>
      <div className="px-5 pb-[120px] pt-1">
        <BodyweightCard
          progress={bodyweight}
          label={t.sec_body}
          goalLabel={t.goal}
          togoLabel={t.togo}
        />
        <VolumeByMuscle items={volume} lang={lang} label={t.sec_volume} />
        <BalanceCard
          balance={bodyBalance}
          label={t.sec_balance}
          frontLabel={t.front}
          backLabel={t.back}
          upperLabel={t.upper}
          lowerLabel={t.lower}
        />
        <OverloadCard
          items={overload}
          label={t.sec_overload}
          hint={t.overload_hint}
          needDataLabel={t.need_data}
        />
        <NutritionGrid nutrition={nutrition} label={t.sec_nutrition} />
        <RecoveryCard recovery={recovery} label={t.sec_recovery} />
      </div>
    </AppShell>
  );
}

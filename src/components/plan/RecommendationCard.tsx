import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import type { WorkoutRecommendation, RecReason } from "@/lib/recommendation";

const REASON_KEY: Record<RecReason, keyof Dictionary> = {
  stale: "rec_reason_stale",
  "low-volume": "rec_reason_low",
  balance: "rec_reason_balance",
};

const BALANCE_KEY = {
  "add-back": "rec_bal_back",
  "add-front": "rec_bal_front",
  "add-lower": "rec_bal_lower",
  "add-upper": "rec_bal_upper",
} as const satisfies Record<string, keyof Dictionary>;

export function RecommendationCard({
  rec,
  lang,
  t,
}: {
  rec: WorkoutRecommendation;
  lang: Lang;
  t: Dictionary;
}) {
  return (
    <div className="mb-3.5 rounded-card border border-accent/30 bg-[linear-gradient(135deg,#1a2408,#0f1206)] p-5">
      <div className="mb-3 text-xs font-bold uppercase tracking-wide text-accent">
        {t.rec_title}
      </div>

      {!rec.enoughData ? (
        <p className="text-sm text-muted">{t.rec_need_data}</p>
      ) : (
        <>
          <div className="mb-3 text-[11px] font-bold uppercase tracking-wide text-muted">
            {t.rec_focus}
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            {rec.focusGroups.map((group) => (
              <span
                key={group.group}
                className="rounded-control bg-surface-2 px-3 py-2 text-[13px] font-bold text-ink"
              >
                {group.name[lang]}{" "}
                <span className="font-mono text-xs font-normal text-muted">
                  · {group.daysSince} {t.rec_days_ago} ·{" "}
                  {t[REASON_KEY[group.reason]]}
                </span>
              </span>
            ))}
          </div>

          {rec.suggestedExercises.length > 0 ? (
            <>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">
                {t.rec_suggested}
              </div>
              <div className="mb-4 space-y-1.5">
                {rec.suggestedExercises.map((exercise) => (
                  <div
                    key={exercise.name}
                    className="flex items-center justify-between rounded-control bg-surface-2 px-3 py-2 text-sm"
                  >
                    <span className="font-bold text-ink">{exercise.name}</span>
                    {exercise.suggestedWeight != null ? (
                      <span className="font-mono text-xs text-accent">
                        {t.rec_try} {exercise.suggestedWeight} {exercise.unit}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {rec.balanceHint ? (
            <p className="mb-4 text-[13px] leading-relaxed text-[#d3d6d4]">
              {t[BALANCE_KEY[rec.balanceHint]]}
            </p>
          ) : null}
        </>
      )}

      <Link
        href="/log/manual"
        className="flex h-12 w-full items-center justify-center rounded-control bg-accent font-extrabold text-bg"
      >
        {t.rec_start_manual}
      </Link>
    </div>
  );
}

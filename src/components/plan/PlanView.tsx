import Link from "next/link";
import type { Session } from "@/lib/types";
import type { Dictionary, Lang } from "@/lib/i18n";

function scheme(sets: Session["exercises"][number]["sets"]): string {
  return sets.map((s) => s.repsTarget ?? s.reps ?? "-").join(" · ");
}

function gaps(session: Session): string[] {
  const summary = session.summary;
  if (!summary || typeof summary !== "object") return [];
  const list = (summary as Record<string, unknown>).missingFromPreviousTrainings;
  return Array.isArray(list) ? (list as string[]) : [];
}

export function PlanView({
  session,
  lang,
  t,
}: {
  session: Session;
  lang: Lang;
  t: Dictionary;
}) {
  const gapList = gaps(session);

  return (
    <div className="px-5 pb-[120px] pt-1">
      <div className="mb-3.5 rounded-card border border-accent/30 bg-[linear-gradient(135deg,#1a2408,#0f1206)] p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-accent">
              {t.planned} · {session.date}
            </div>
            <div className="mt-1 text-2xl font-black leading-tight text-ink">
              {t.workout} {session.letter}
            </div>
          </div>
          <span className="flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center rounded-control bg-accent text-2xl font-black text-bg">
            {session.letter}
          </span>
        </div>
        <div className="mt-3.5 text-sm leading-relaxed text-[#d3d6d4]">
          {session.focus[lang]}
        </div>
      </div>

      {gapList.length > 0 ? (
        <>
          <div className="mb-2.5 mt-4 px-1 text-xs font-bold uppercase tracking-wide text-muted">
            {t.gaps}
          </div>
          <div className="mb-5 flex flex-wrap gap-2">
            {gapList.map((gap) => (
              <span
                key={gap}
                className="rounded-control border border-danger/30 bg-danger/[0.12] px-3 py-2 text-[13px] font-bold text-danger-soft"
              >
                {gap}
              </span>
            ))}
          </div>
        </>
      ) : null}

      {session.exercises.map((exercise) => (
        <div
          key={exercise.name}
          className="mb-3 rounded-card border border-white/5 bg-surface p-4"
        >
          <div className="flex items-baseline justify-between">
            <span className="text-base font-extrabold text-ink">
              {exercise.name}
            </span>
            <span className="font-mono text-[13px] text-accent">
              {scheme(exercise.sets)}
            </span>
          </div>
          <div className="my-1 text-xs text-muted">{exercise.muscleGroup}</div>
          {exercise.note ? (
            <div className="text-[13px] leading-relaxed text-[#c4c8c6]">
              {exercise.note}
            </div>
          ) : null}
        </div>
      ))}

      {session.rules && session.rules.length > 0 ? (
        <div className="mt-1.5 rounded-card border border-white/5 bg-surface-2 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wide text-accent">
            {t.rules}
          </div>
          {session.rules.map((rule) => (
            <div key={rule} className="flex gap-2.5 py-1.5 text-sm text-[#d3d6d4]">
              <span className="text-accent">·</span>
              <span>{rule}</span>
            </div>
          ))}
        </div>
      ) : null}

      <Link
        href="/log"
        className="mt-5 flex h-14 w-full items-center justify-center rounded-control bg-accent font-extrabold text-bg shadow-[0_12px_30px_rgba(200,255,47,0.2)]"
      >
        {t.start_this}
      </Link>
    </div>
  );
}

import Link from "next/link";
import type { Session } from "@/lib/types";
import type { Dictionary } from "@/lib/i18n";
import { JsonPeripheralBlock } from "@/components/JsonPeripheralBlock";

const blockClassName = "mt-3 rounded-card border border-white/10 bg-surface-2 p-4";

export function SessionDetail({
  session,
  lang,
  t,
}: {
  session: Session;
  lang: "ru" | "en" | "de";
  t: Dictionary;
}) {
  return (
    <div className="px-5 pb-[120px] pt-1">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-control bg-surface px-2.5 py-1.5 font-mono text-xs text-accent">
          {session.date}
        </span>
        {session.week != null ? (
          <span className="rounded-control bg-surface px-2.5 py-1.5 font-mono text-xs text-[#c4c8c6]">
            {t.week} {session.week}
          </span>
        ) : null}
      </div>
      <div className="mb-5 text-[15px] text-[#c4c8c6]">
        {session.focus[lang]}
      </div>

      {session.exercises.map((exercise) => (
        <div
          key={exercise.name}
          className="mb-3 rounded-card border border-white/5 bg-surface p-4"
        >
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-base font-extrabold text-ink">
              {exercise.name}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {exercise.muscleGroup}
            </span>
          </div>
          {exercise.sets.map((set) => (
            <div
              key={set.setNo}
              className="flex items-center gap-3 border-t border-white/5 py-1.5 first:border-t-0"
            >
              <span className="w-[22px] font-mono text-xs text-muted">
                {set.setNo}
              </span>
              <span className="font-mono text-[15px] font-bold text-ink">
                {set.weight ?? "-"} × {set.reps ?? "-"}
              </span>
              {set.note ? (
                <span className="text-xs text-accent">{set.note}</span>
              ) : null}
            </div>
          ))}
          {exercise.note ? (
            <div className="mt-2.5 text-xs italic text-muted">
              {exercise.note}
            </div>
          ) : null}
        </div>
      ))}

      <JsonPeripheralBlock
        title={t.sec_activity}
        data={session.activity}
        className={blockClassName}
      />
      <JsonPeripheralBlock
        title={t.sec_nutrition}
        data={session.nutrition}
        className={blockClassName}
      />
      <JsonPeripheralBlock
        title={t.sec_recovery}
        data={session.recovery}
        className={blockClassName}
      />
      <JsonPeripheralBlock
        title={t.sec_preworkout}
        data={session.preworkout}
        className={blockClassName}
      />

      {session.coachNotes && session.coachNotes.length > 0 ? (
        <div className="mt-3 rounded-card border border-accent/20 bg-[linear-gradient(135deg,#12160a,#0b0c0e)] p-4">
          <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-accent">
            {t.detail_notes}
          </div>
          {session.coachNotes.map((note) => (
            <div key={note} className="flex gap-2 py-1 text-sm text-[#d3d6d4]">
              <span className="text-accent">-</span>
              <span>{note}</span>
            </div>
          ))}
        </div>
      ) : null}

      <Link
        href={`/log?from=${session.id}`}
        className="mt-5 flex h-[54px] w-full items-center justify-center rounded-control bg-accent font-extrabold text-bg"
      >
        {t.repeat_btn}
      </Link>
    </div>
  );
}

import Link from "next/link";

export interface PlannedCardProps {
  letter: string;
  date: string;
  focus: string;
  exerciseCount: number;
  setCount: number;
  plannedLabel: string;
  exercisesLabel: string;
  setsLabel: string;
}

export function PlannedCard({
  letter,
  date,
  focus,
  exerciseCount,
  setCount,
  plannedLabel,
  exercisesLabel,
  setsLabel,
}: PlannedCardProps) {
  return (
    <Link
      href="/plan"
      className="relative mb-5 block overflow-hidden rounded-card border border-accent/35 bg-[linear-gradient(135deg,#1a2408_0%,#0f1206_100%)] p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-accent">
            {plannedLabel} · {date}
          </div>
          <div className="mt-1.5 text-[26px] font-black tracking-tight text-ink">
            {letter}
          </div>
          <div className="mt-1 text-sm text-[#c4c8c6]">{focus}</div>
        </div>
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-control bg-accent text-2xl font-black text-bg">
          {letter}
        </span>
      </div>
      <div className="mt-4 flex gap-4 font-mono text-xs text-muted">
        <span>
          <b className="text-ink">{exerciseCount}</b> {exercisesLabel}
        </span>
        <span>
          <b className="text-ink">{setCount}</b> {setsLabel}
        </span>
      </div>
    </Link>
  );
}

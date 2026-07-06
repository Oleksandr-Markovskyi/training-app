import type { BodyweightProgress } from "@/lib/analytics";

export function BodyweightCard({
  progress,
  label,
  goalLabel,
  togoLabel,
}: {
  progress: BodyweightProgress;
  label: string;
  goalLabel: string;
  togoLabel: string;
}) {
  if (progress.now === null) return null;
  const toGo = (progress.now - progress.goal).toFixed(1);

  return (
    <div className="mb-3.5 rounded-card border border-accent/20 bg-[linear-gradient(135deg,#12160a,#0d0f12)] p-5">
      <div className="text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </div>
      <div className="mt-2 flex items-end gap-3.5">
        <span className="font-mono text-[44px] font-bold leading-none text-ink">
          {progress.now}
        </span>
        <span className="mb-1.5 text-sm text-muted">
          {goalLabel} {progress.goal} · {toGo} {togoLabel}
        </span>
      </div>
      <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full bg-accent"
          style={{ width: `${progress.pct}%` }}
        />
      </div>
    </div>
  );
}

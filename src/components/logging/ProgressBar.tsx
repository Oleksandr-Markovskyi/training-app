export function ProgressBar({
  done,
  total,
  pct,
}: {
  done: number;
  total: number;
  pct: number;
}) {
  return (
    <div className="mb-4 flex items-center gap-3.5 px-5">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-accent shadow-[0_0_14px_rgba(200,255,47,0.5)] transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono text-[13px] font-bold text-ink">
        {done}/{total}
      </span>
    </div>
  );
}

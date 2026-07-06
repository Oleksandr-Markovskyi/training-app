import type { OverloadResult } from "@/lib/analytics";

export function OverloadCard({
  items,
  label,
  hint,
  needDataLabel,
}: {
  items: OverloadResult[];
  label: string;
  hint: string;
  needDataLabel: string;
}) {
  if (items.length === 0) return null;

  return (
    <div className="mb-3.5 rounded-card border border-white/10 bg-surface p-5">
      <div className="text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </div>
      <div className="mb-4 mt-1.5 text-xs text-muted">{hint}</div>
      {items.map((item) => {
        const track = item.points.map((p) => `${p.letter} ${p.weight}`).join(" -> ");
        const positive = item.delta !== null && item.delta > 0;
        return (
          <div
            key={item.exerciseName}
            className="flex items-center justify-between border-t border-white/5 py-2.5 first:border-t-0"
          >
            <div>
              <div className="text-sm font-bold text-ink">
                {item.exerciseName}
              </div>
              <div className="mt-0.5 font-mono text-xs text-muted">
                {track || "-"}
              </div>
            </div>
            <span
              className={`rounded-control px-2.5 py-1.5 font-mono text-sm font-bold ${
                positive ? "bg-accent text-bg" : "bg-surface-2 text-muted"
              }`}
            >
              {item.delta === null
                ? needDataLabel
                : `${item.delta >= 0 ? "+" : ""}${item.delta} kg`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

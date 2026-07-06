import { humanizeKey, formatValue, flattenEntries } from "@/lib/format";

export function NutritionGrid({
  nutrition,
  label,
}: {
  nutrition: unknown;
  label: string;
}) {
  if (!nutrition || typeof nutrition !== "object") return null;
  const entries = flattenEntries(nutrition as Record<string, unknown>)
    .map(([key, value]) => [key, formatValue(value)] as const)
    .filter((entry): entry is [string, string] => entry[1] !== null);
  if (entries.length === 0) return null;

  return (
    <div className="mb-3.5 rounded-card border border-white/10 bg-surface p-5">
      <div className="mb-4 text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {entries.map(([key, value]) => (
          <div key={key} className="rounded-control bg-surface-2 p-3.5">
            <div className="font-mono text-[22px] font-bold text-ink">
              {value}
            </div>
            <div className="mt-1 text-xs text-muted">{humanizeKey(key)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

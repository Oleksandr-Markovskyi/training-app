import { flattenEntries, humanizeKey, formatValue } from "@/lib/format";

/**
 * Renders a titled card of key-value rows from a JSONB peripheral field
 * (activity, nutrition, recovery, preworkout). Nested objects are flattened
 * first so a value is never stringified as "[object Object]". Shared by
 * SessionDetail (journal detail) and RecoveryCard (analytics) - the only
 * difference between their prior near-identical copies was outer spacing,
 * which the caller controls via `className`.
 */
export function JsonPeripheralBlock({
  title,
  data,
  className,
}: {
  title: string;
  data: unknown;
  className: string;
}) {
  if (!data || typeof data !== "object") return null;
  const entries = flattenEntries(data as Record<string, unknown>)
    .map(([key, value]) => [key, formatValue(value)] as const)
    .filter((entry): entry is [string, string] => entry[1] !== null);
  if (entries.length === 0) return null;

  return (
    <div className={className}>
      <div className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
        {title}
      </div>
      {entries.map(([key, value]) => (
        <div
          key={key}
          className="flex justify-between border-t border-white/5 py-2 first:border-t-0"
        >
          <span className="text-sm text-[#c4c8c6]">{humanizeKey(key)}</span>
          <span className="font-mono text-sm font-bold text-ink">
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

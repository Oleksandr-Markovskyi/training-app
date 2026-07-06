import type { MuscleVolume } from "@/lib/analytics";
import type { Lang } from "@/lib/i18n";

export function VolumeByMuscle({
  items,
  lang,
  label,
}: {
  items: MuscleVolume[];
  lang: Lang;
  label: string;
}) {
  if (items.length === 0) return null;

  return (
    <div className="mb-3.5 rounded-card border border-white/10 bg-surface p-5">
      <div className="mb-4 text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </div>
      {items.map((item) => (
        <div key={item.group} className="mb-3.5">
          <div className="mb-2 flex items-center justify-between gap-2.5 text-[13px]">
            <span className="flex min-w-0 items-center gap-2 font-semibold">
              <span className="truncate">{item.name[lang]}</span>
              {item.tag ? (
                <span
                  className={`whitespace-nowrap text-[10px] font-extrabold uppercase tracking-wide ${
                    item.tag === "high" ? "text-accent" : "text-danger-soft"
                  }`}
                >
                  {item.tag}
                </span>
              ) : null}
            </span>
            <span className="flex-shrink-0 font-mono text-muted">
              {item.volume.toLocaleString(
                lang === "ru" ? "ru-RU" : lang === "de" ? "de-DE" : "en-US",
              )}
            </span>
          </div>
          <div className="h-[9px] overflow-hidden rounded-full bg-surface-2">
            <div
              className={`h-full rounded-full ${
                item.tag === "gap" ? "bg-danger" : "bg-accent"
              }`}
              style={{ width: `${item.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

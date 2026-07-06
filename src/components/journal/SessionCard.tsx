import Link from "next/link";
import type { Lang } from "@/lib/i18n";

export interface SessionCardProps {
  id: string;
  letter: string;
  focus: string;
  date: string;
  setCount: number;
  tonnage: number;
  weightLabel: string;
  lang: Lang;
  setsLabel: string;
  volUnitLabel: string;
}

export function SessionCard({
  id,
  letter,
  focus,
  date,
  setCount,
  tonnage,
  weightLabel,
  lang,
  setsLabel,
  volUnitLabel,
}: SessionCardProps) {
  return (
    <Link
      href={`/session/${id}`}
      className="mb-3 block rounded-card border border-white/10 bg-surface p-[18px]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-[46px] w-[46px] items-center justify-center rounded-control border border-accent/20 bg-surface-2 text-xl font-black text-accent">
            {letter}
          </span>
          <div>
            <div className="text-[17px] font-extrabold tracking-tight text-ink">
              {focus}
            </div>
          </div>
        </div>
        <span className="font-mono text-xs text-muted">{date}</span>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2 font-mono text-[11px] text-[#c4c8c6]">
        <span className="rounded-control bg-surface-2 px-2.5 py-1.5">
          {setCount} {setsLabel}
        </span>
        <span className="rounded-control bg-surface-2 px-2.5 py-1.5">
          {tonnage.toLocaleString(lang === "ru" ? "ru-RU" : lang === "de" ? "de-DE" : "en-US")}{" "}
          {volUnitLabel}
        </span>
        <span className="rounded-control bg-surface-2 px-2.5 py-1.5">
          {weightLabel}
        </span>
      </div>
    </Link>
  );
}

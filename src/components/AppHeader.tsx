"use client";

import { useRouter } from "next/navigation";
import { useLang } from "@/lib/useLang";

export function AppHeader({
  title,
  showBack,
}: {
  title?: string;
  showBack?: boolean;
}) {
  const { lang, toggleLang } = useLang();
  const router = useRouter();

  return (
    <header className="flex min-h-[52px] flex-shrink-0 items-center justify-between gap-3 px-5 pb-3.5 pt-2">
      <div className="flex min-w-0 items-center gap-3">
        {showBack ? (
          <button
            onClick={() => router.back()}
            aria-label="Back"
            className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-control border border-white/10 bg-surface text-lg text-ink"
          >
            ‹
          </button>
        ) : null}
        {!showBack && !title ? (
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-control bg-accent shadow-[0_0_18px_rgba(200,255,47,0.55)]" />
            <span className="text-[19px] font-black tracking-tight text-ink">
              OVERLOAD
            </span>
          </div>
        ) : null}
        {title ? (
          <span className="truncate text-xl font-extrabold tracking-tight text-ink">
            {title}
          </span>
        ) : null}
      </div>
      <button
        onClick={toggleLang}
        aria-label="Switch language"
        className="h-[38px] flex-shrink-0 rounded-control border border-white/10 bg-surface px-3 font-mono text-xs font-extrabold tracking-wide text-muted"
      >
        {lang.toUpperCase()}
      </button>
    </header>
  );
}

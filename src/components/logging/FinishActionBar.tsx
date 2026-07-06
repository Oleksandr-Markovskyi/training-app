import type { ReactNode } from "react";

/** Shared sticky bottom Cancel/Finish bar for both logging screens
 * (template and manual). */
export function FinishActionBar({
  onCancel,
  onFinish,
  finishLabel,
  disabled,
}: {
  onCancel: () => void;
  onFinish: () => void;
  finishLabel: ReactNode;
  disabled: boolean;
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 flex items-center gap-3 border-t border-white/10 bg-[#0a0b0d]/95 px-5 pb-[30px] pt-3.5 backdrop-blur-xl sm:absolute">
      <button
        type="button"
        onClick={onCancel}
        aria-label="Cancel"
        className="flex h-[52px] w-14 items-center justify-center rounded-control border border-white/10 bg-surface text-xl text-muted"
      >
        ✕
      </button>
      <button
        type="button"
        onClick={onFinish}
        disabled={disabled}
        className="h-[52px] flex-1 rounded-control bg-accent font-extrabold text-bg disabled:opacity-60"
      >
        {finishLabel}
      </button>
    </div>
  );
}

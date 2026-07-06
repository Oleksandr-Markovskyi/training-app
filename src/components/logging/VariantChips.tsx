import type { LoggingSet } from "./logging-reducer";

const OFFSETS = [-5, -2.5, 0, 2.5, 5];

export function VariantChips({
  set,
  weightLabel,
  repsLabel,
  onWeightInput,
  onIncReps,
  onDecReps,
}: {
  set: LoggingSet;
  weightLabel: string;
  repsLabel: string;
  onWeightInput: (value: number) => void;
  onIncReps: () => void;
  onDecReps: () => void;
}) {
  const base = set.weight ?? set.lastWeight ?? 20;
  // De-duplicate: for a light weight (e.g. base <= 2.5), multiple offsets
  // clamp to the same value at 0, which would otherwise render two buttons
  // with the same React key and the same "selected" state.
  const chips = [
    ...new Set(
      OFFSETS.map((offset) => Math.max(0, Math.round((base + offset) * 10) / 10)),
    ),
  ];

  return (
    <div>
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
        {weightLabel} ·{" "}
        <span className="font-mono text-ink">{set.weight ?? "-"}</span>
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {chips.map((chip) => {
          const selected = set.weight === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => onWeightInput(chip)}
              className={`h-10 min-w-[52px] rounded-[11px] border px-2.5 font-mono text-[15px] font-bold ${
                selected
                  ? "border-accent bg-accent text-bg"
                  : "border-white/10 bg-surface-2 text-ink"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
        {repsLabel}
      </div>
      <div className="flex w-[150px] items-center rounded-control bg-surface-2 p-1">
        <button
          type="button"
          onClick={onDecReps}
          aria-label="Decrease reps"
          className="h-[38px] w-[38px] rounded-[9px] bg-[#1c1f23] text-xl text-ink"
        >
          -
        </button>
        <span className="flex-1 text-center font-mono text-lg font-bold text-ink">
          {set.reps ?? "-"}
        </span>
        <button
          type="button"
          onClick={onIncReps}
          aria-label="Increase reps"
          className="h-[38px] w-[38px] rounded-[9px] bg-[#1c1f23] text-xl text-accent"
        >
          +
        </button>
      </div>
    </div>
  );
}

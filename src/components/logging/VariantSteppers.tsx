import type { LoggingSet } from "./logging-reducer";

export function VariantSteppers({
  set,
  weightLabel,
  repsLabel,
  onIncWeight,
  onDecWeight,
  onIncReps,
  onDecReps,
}: {
  set: LoggingSet;
  weightLabel: string;
  repsLabel: string;
  onIncWeight: () => void;
  onDecWeight: () => void;
  onIncReps: () => void;
  onDecReps: () => void;
}) {
  return (
    <div className="flex gap-2.5">
      <div className="flex-1">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
          {weightLabel}
        </div>
        <div className="flex items-center rounded-control bg-surface-2 p-1">
          <button
            type="button"
            onClick={onDecWeight}
            aria-label="Decrease weight"
            className="h-10 w-10 rounded-[9px] bg-[#1c1f23] text-xl text-ink"
          >
            -
          </button>
          <span className="flex-1 text-center font-mono text-xl font-bold text-ink">
            {set.weight ?? "-"}
          </span>
          <button
            type="button"
            onClick={onIncWeight}
            aria-label="Increase weight"
            className="h-10 w-10 rounded-[9px] bg-[#1c1f23] text-xl text-accent"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex-1">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
          {repsLabel}
        </div>
        <div className="flex items-center rounded-control bg-surface-2 p-1">
          <button
            type="button"
            onClick={onDecReps}
            aria-label="Decrease reps"
            className="h-10 w-10 rounded-[9px] bg-[#1c1f23] text-xl text-ink"
          >
            -
          </button>
          <span className="flex-1 text-center font-mono text-xl font-bold text-ink">
            {set.reps ?? "-"}
          </span>
          <button
            type="button"
            onClick={onIncReps}
            aria-label="Increase reps"
            className="h-10 w-10 rounded-[9px] bg-[#1c1f23] text-xl text-accent"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

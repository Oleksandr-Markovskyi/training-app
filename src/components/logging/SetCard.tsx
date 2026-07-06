import type { LoggingSet, Variant } from "./logging-reducer";
import { VariantSteppers } from "./VariantSteppers";
import { VariantFields } from "./VariantFields";
import { VariantChips } from "./VariantChips";

const WEIGHT_STEP = 2.5;
const REPS_STEP = 1;

export function SetCard({
  set,
  variant,
  labels,
  onWeightChange,
  onRepsChange,
  onToggleDone,
  onPrefill,
}: {
  set: LoggingSet;
  variant: Variant;
  labels: {
    setWord: string;
    target: string;
    last: string;
    weight: string;
    reps: string;
    diagnostic: string;
  };
  onWeightChange: (weight: number | null) => void;
  onRepsChange: (reps: number | null) => void;
  onToggleDone: () => void;
  onPrefill: () => void;
}) {
  const incWeight = () =>
    onWeightChange(
      Math.round(((set.weight ?? set.lastWeight ?? 0) + WEIGHT_STEP) * 10) /
        10,
    );
  const decWeight = () =>
    onWeightChange(
      Math.max(
        0,
        Math.round(((set.weight ?? set.lastWeight ?? 0) - WEIGHT_STEP) * 10) /
          10,
      ),
    );
  const incReps = () =>
    onRepsChange((set.reps ?? set.lastReps ?? 0) + REPS_STEP);
  const decReps = () =>
    onRepsChange(Math.max(0, (set.reps ?? set.lastReps ?? 0) - REPS_STEP));

  return (
    <div
      className={`mb-2.5 rounded-control border p-3.5 transition-colors ${
        set.done ? "border-accent" : "border-white/10"
      } bg-surface`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-bold text-[#c4c8c6]">
            {labels.setWord} {set.setNo}
          </span>
          <span className="font-mono text-[11px] text-muted">
            {labels.target} {set.target}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleDone}
          aria-label="Toggle set done"
          className={`flex h-[34px] w-[34px] items-center justify-center rounded-control border text-base ${
            set.done
              ? "border-accent bg-accent text-bg"
              : "border-white/10 bg-transparent text-muted"
          }`}
        >
          ✓
        </button>
      </div>

      {set.lastWeight != null ? (
        <button
          type="button"
          onClick={onPrefill}
          className="mb-3 inline-flex items-center gap-1.5 rounded-control border border-dashed border-accent/40 bg-accent/[0.07] px-2.5 py-1.5 font-mono text-xs font-bold text-accent"
        >
          ↺ {labels.last} {set.lastWeight}×{set.lastReps}
        </button>
      ) : (
        <div className="mb-3 text-xs italic text-muted">
          {labels.diagnostic}
        </div>
      )}

      {variant === "steppers" && (
        <VariantSteppers
          set={set}
          weightLabel={labels.weight}
          repsLabel={labels.reps}
          onIncWeight={incWeight}
          onDecWeight={decWeight}
          onIncReps={incReps}
          onDecReps={decReps}
        />
      )}
      {variant === "fields" && (
        <VariantFields
          set={set}
          weightLabel={labels.weight}
          repsLabel={labels.reps}
          onWeightInput={onWeightChange}
          onRepsInput={onRepsChange}
        />
      )}
      {variant === "chips" && (
        <VariantChips
          set={set}
          weightLabel={labels.weight}
          repsLabel={labels.reps}
          onWeightInput={onWeightChange}
          onIncReps={incReps}
          onDecReps={decReps}
        />
      )}
    </div>
  );
}

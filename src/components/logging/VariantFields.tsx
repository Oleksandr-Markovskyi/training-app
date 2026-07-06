import type { LoggingSet } from "./logging-reducer";
import { parseNumberOrNull } from "@/lib/format";

export function VariantFields({
  set,
  weightLabel,
  repsLabel,
  onWeightInput,
  onRepsInput,
}: {
  set: LoggingSet;
  weightLabel: string;
  repsLabel: string;
  onWeightInput: (value: number | null) => void;
  onRepsInput: (value: number | null) => void;
}) {
  return (
    <div className="flex gap-2.5">
      <label className="flex-1">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
          {weightLabel}
        </div>
        <input
          type="number"
          inputMode="decimal"
          value={set.weight ?? ""}
          onChange={(e) => onWeightInput(parseNumberOrNull(e.target.value))}
          placeholder="0"
          className="h-[50px] w-full rounded-control border border-white/10 bg-surface-2 text-center font-mono text-xl font-bold text-ink outline-none focus:border-accent"
        />
      </label>
      <label className="flex-1">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
          {repsLabel}
        </div>
        <input
          type="number"
          inputMode="numeric"
          value={set.reps ?? ""}
          onChange={(e) => onRepsInput(parseNumberOrNull(e.target.value))}
          placeholder="0"
          className="h-[50px] w-full rounded-control border border-white/10 bg-surface-2 text-center font-mono text-xl font-bold text-ink outline-none focus:border-accent"
        />
      </label>
    </div>
  );
}

import type { ManualSet } from "./manual-logging-reducer";
import { parseNumberOrNull } from "@/lib/format";

export function ManualSetRow({
  set,
  setNo,
  labels,
  onWeightChange,
  onRepsChange,
  onNoteChange,
  onRemove,
}: {
  set: ManualSet;
  setNo: number;
  labels: {
    setWord: string;
    weight: string;
    reps: string;
    note: string;
    notePlaceholder: string;
    remove: string;
  };
  onWeightChange: (weight: number | null) => void;
  onRepsChange: (reps: number | null) => void;
  onNoteChange: (note: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="mb-2.5 rounded-control border border-white/10 bg-surface-2 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[13px] font-bold text-[#c4c8c6]">
          {labels.setWord} {setNo}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${labels.remove} ${labels.setWord.toLowerCase()} ${setNo}`}
          className="text-xs text-muted"
        >
          ✕
        </button>
      </div>
      <div className="mb-2 flex gap-2.5">
        <label className="flex-1">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            {labels.weight}
          </div>
          <input
            type="number"
            inputMode="decimal"
            value={set.weight ?? ""}
            onChange={(e) => onWeightChange(parseNumberOrNull(e.target.value))}
            placeholder="0"
            className="h-[46px] w-full rounded-control border border-white/10 bg-surface text-center font-mono text-lg font-bold text-ink outline-none focus:border-accent"
          />
        </label>
        <label className="flex-1">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            {labels.reps}
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={set.reps ?? ""}
            onChange={(e) => onRepsChange(parseNumberOrNull(e.target.value))}
            placeholder="0"
            className="h-[46px] w-full rounded-control border border-white/10 bg-surface text-center font-mono text-lg font-bold text-ink outline-none focus:border-accent"
          />
        </label>
      </div>
      <label className="block">
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
          {labels.note}
        </div>
        <input
          type="text"
          value={set.note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder={labels.notePlaceholder}
          className="h-10 w-full rounded-control border border-white/10 bg-surface px-3 text-sm text-ink outline-none focus:border-accent"
        />
      </label>
    </div>
  );
}

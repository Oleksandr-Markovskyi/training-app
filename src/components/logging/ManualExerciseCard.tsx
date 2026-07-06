import type { ManualExercise } from "./manual-logging-reducer";
import type { MuscleGroupOption } from "@/lib/analytics";
import type { ExerciseCatalogEntry } from "@/lib/queries";
import { ManualSetRow } from "./ManualSetRow";

export function ManualExerciseCard({
  exercise,
  index,
  catalog,
  muscleGroups,
  labels,
  onNameChange,
  onGroupChange,
  onUnitChange,
  onAddSet,
  onRemoveSet,
  onWeightChange,
  onRepsChange,
  onNoteChange,
  onRemoveExercise,
}: {
  exercise: ManualExercise;
  index: number;
  catalog: ExerciseCatalogEntry[];
  muscleGroups: MuscleGroupOption[];
  labels: {
    exerciseName: string;
    exercisePlaceholder: string;
    muscleGroup: string;
    unit: string;
    addSet: string;
    remove: string;
    setWord: string;
    weight: string;
    reps: string;
    note: string;
    notePlaceholder: string;
  };
  onNameChange: (name: string) => void;
  onGroupChange: (muscleGroup: string) => void;
  onUnitChange: (unit: string) => void;
  onAddSet: () => void;
  onRemoveSet: (setKey: string) => void;
  onWeightChange: (setKey: string, weight: number | null) => void;
  onRepsChange: (setKey: string, reps: number | null) => void;
  onNoteChange: (setKey: string, note: string) => void;
  onRemoveExercise: () => void;
}) {
  const datalistId = `catalog-${exercise.key}`;

  const handleNameChange = (name: string) => {
    onNameChange(name);
    const known = catalog.find((entry) => entry.name === name);
    if (known) {
      onGroupChange(known.muscleGroup);
      onUnitChange(known.unit);
    }
  };

  return (
    <div className="mb-4 rounded-card border border-white/10 bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-muted">
          {labels.exerciseName} {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemoveExercise}
          aria-label={`${labels.remove} ${labels.exerciseName.toLowerCase()} ${index + 1}`}
          className="text-xs text-muted"
        >
          ✕ {labels.remove}
        </button>
      </div>

      <label className="mb-3 block">
        <input
          list={datalistId}
          type="text"
          value={exercise.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder={labels.exercisePlaceholder}
          className="h-[46px] w-full rounded-control border border-white/10 bg-surface-2 px-3 font-bold text-ink outline-none focus:border-accent"
        />
        <datalist id={datalistId}>
          {catalog.map((entry) => (
            <option key={entry.name} value={entry.name} />
          ))}
        </datalist>
      </label>

      <div className="mb-3 flex gap-2.5">
        <label className="flex-1">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            {labels.muscleGroup}
          </div>
          <select
            value={exercise.muscleGroup}
            onChange={(e) => onGroupChange(e.target.value)}
            className="h-[42px] w-full rounded-control border border-white/10 bg-surface-2 px-2 text-sm text-ink outline-none focus:border-accent"
          >
            {muscleGroups.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="w-24">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            {labels.unit}
          </div>
          <input
            type="text"
            value={exercise.unit}
            onChange={(e) => onUnitChange(e.target.value)}
            className="h-[42px] w-full rounded-control border border-white/10 bg-surface-2 px-2 text-center text-sm text-ink outline-none focus:border-accent"
          />
        </label>
      </div>

      {exercise.sets.map((set, setIndex) => (
        <ManualSetRow
          key={set.key}
          set={set}
          setNo={setIndex + 1}
          labels={{
            setWord: labels.setWord,
            weight: labels.weight,
            reps: labels.reps,
            note: labels.note,
            notePlaceholder: labels.notePlaceholder,
            remove: labels.remove,
          }}
          onWeightChange={(weight) => onWeightChange(set.key, weight)}
          onRepsChange={(reps) => onRepsChange(set.key, reps)}
          onNoteChange={(note) => onNoteChange(set.key, note)}
          onRemove={() => onRemoveSet(set.key)}
        />
      ))}

      <button
        type="button"
        onClick={onAddSet}
        className="mt-1 w-full rounded-control border border-dashed border-accent/40 py-2 text-sm font-bold text-accent"
      >
        {labels.addSet}
      </button>
    </div>
  );
}

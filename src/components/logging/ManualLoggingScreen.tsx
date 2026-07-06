"use client";

import { useReducer, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { ExerciseCatalogEntry } from "@/lib/queries";
import type { MuscleGroupOption } from "@/lib/analytics";
import { finishWorkout } from "@/lib/actions";
import { localDateString } from "@/lib/date";
import { resolveFinishErrorMessage } from "@/lib/finish-error";
import {
  initialManualState,
  manualReducer,
  manualToPayload,
} from "./manual-logging-reducer";
import { ManualExerciseCard } from "./ManualExerciseCard";
import { ErrorBanner } from "./ErrorBanner";
import { FinishActionBar } from "./FinishActionBar";

export function ManualLoggingScreen({
  catalog,
  muscleGroups,
  t,
}: {
  catalog: ExerciseCatalogEntry[];
  muscleGroups: MuscleGroupOption[];
  t: Dictionary;
}) {
  const [state, dispatch] = useReducer(manualReducer, undefined, initialManualState);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const payload = manualToPayload(state);
  const canFinish = payload.length > 0;

  const handleFinish = () => {
    if (!canFinish) return;
    setError(null);
    startTransition(async () => {
      const result = await finishWorkout({
        date: localDateString(),
        letter: "M",
        week: null,
        exercises: payload,
      });
      if (result.ok) {
        router.push("/?saved=1");
      } else {
        setError(resolveFinishErrorMessage(result.errorReason, t));
      }
    });
  };

  return (
    <div className="relative flex flex-1 flex-col pb-[130px]">
      <div className="px-5 pt-1">
        {state.exercises.length === 0 ? (
          <p className="mb-4 text-center text-sm text-muted">
            {t.empty_exercise_hint}
          </p>
        ) : null}

        {state.exercises.map((exercise, index) => (
          <ManualExerciseCard
            key={exercise.key}
            exercise={exercise}
            index={index}
            catalog={catalog}
            muscleGroups={muscleGroups}
            labels={{
              exerciseName: t.exercise_name,
              exercisePlaceholder: t.exercise_placeholder,
              muscleGroup: t.muscle_group,
              unit: t.unit_label,
              addSet: t.add_set,
              remove: t.remove,
              setWord: t.set_word,
              weight: t.weight,
              reps: t.reps,
              note: t.note_label,
              notePlaceholder: t.note_placeholder,
            }}
            onNameChange={(name) =>
              dispatch({ type: "SET_NAME", exerciseKey: exercise.key, name })
            }
            onGroupChange={(muscleGroup) =>
              dispatch({
                type: "SET_GROUP",
                exerciseKey: exercise.key,
                muscleGroup,
              })
            }
            onUnitChange={(unit) =>
              dispatch({ type: "SET_UNIT", exerciseKey: exercise.key, unit })
            }
            onAddSet={() =>
              dispatch({
                type: "ADD_SET",
                exerciseKey: exercise.key,
                setKey: crypto.randomUUID(),
              })
            }
            onRemoveSet={(setKey) =>
              dispatch({ type: "REMOVE_SET", exerciseKey: exercise.key, setKey })
            }
            onWeightChange={(setKey, weight) =>
              dispatch({
                type: "SET_WEIGHT",
                exerciseKey: exercise.key,
                setKey,
                weight,
              })
            }
            onRepsChange={(setKey, reps) =>
              dispatch({
                type: "SET_REPS",
                exerciseKey: exercise.key,
                setKey,
                reps,
              })
            }
            onNoteChange={(setKey, note) =>
              dispatch({
                type: "SET_NOTE",
                exerciseKey: exercise.key,
                setKey,
                note,
              })
            }
            onRemoveExercise={() =>
              dispatch({ type: "REMOVE_EXERCISE", exerciseKey: exercise.key })
            }
          />
        ))}

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "ADD_EXERCISE",
              exerciseKey: crypto.randomUUID(),
              setKey: crypto.randomUUID(),
            })
          }
          className="mb-4 w-full rounded-control border border-dashed border-white/15 py-3 text-sm font-bold text-muted"
        >
          {t.add_exercise}
        </button>
      </div>

      <ErrorBanner message={error} />

      <FinishActionBar
        onCancel={() => router.back()}
        onFinish={handleFinish}
        disabled={isPending || !canFinish}
        finishLabel={t.finish_btn}
      />
    </div>
  );
}

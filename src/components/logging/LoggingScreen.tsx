"use client";

import { useReducer, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { WorkoutDraft } from "@/lib/actions";
import { finishWorkout } from "@/lib/actions";
import { localDateString } from "@/lib/date";
import { resolveFinishErrorMessage } from "@/lib/finish-error";
import {
  initialLoggingState,
  loggingReducer,
  loggingProgress,
} from "./logging-reducer";
import { ProgressBar } from "./ProgressBar";
import { VariantSwitch } from "./VariantSwitch";
import { SetCard } from "./SetCard";
import { ErrorBanner } from "./ErrorBanner";
import { FinishActionBar } from "./FinishActionBar";

export function LoggingScreen({
  draft,
  t,
}: {
  draft: WorkoutDraft;
  t: Dictionary;
}) {
  const [state, dispatch] = useReducer(loggingReducer, draft, initialLoggingState);
  const progress = loggingProgress(state);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleFinish = () => {
    setError(null);
    startTransition(async () => {
      const result = await finishWorkout({
        date: localDateString(),
        letter: state.letter,
        week: state.week,
        focus: draft.focus,
        sourcePlanId: state.isFromPlan ? state.sourceId : undefined,
        exercises: state.exercises.map((exercise) => ({
          name: exercise.name,
          muscleGroup: exercise.muscleGroup,
          unit: exercise.unit,
          sets: exercise.sets
            .filter((set) => set.done)
            .map((set) => ({
              setNo: set.setNo,
              weight: set.weight,
              reps: set.reps,
              repsTarget: set.target,
            })),
        })),
      });
      if (result.ok) {
        // Toast lives on the destination page (see SavedToast on the
        // Journal page) - this component unmounts immediately on navigate,
        // so a toast set here would never be visible.
        router.push("/?saved=1");
      } else {
        setError(resolveFinishErrorMessage(result.errorReason, t));
      }
    });
  };

  return (
    <div className="relative flex flex-1 flex-col pb-[130px]">
      <div className="px-5">
        <ProgressBar {...progress} />
        <VariantSwitch
          variant={state.variant}
          onChange={(variant) => dispatch({ type: "SET_VARIANT", variant })}
          labels={{
            v_steppers: t.v_steppers,
            v_prefill: t.v_prefill,
            v_chips: t.v_chips,
          }}
        />
      </div>

      {state.exercises.map((exercise, exerciseIndex) => (
        <div key={exercise.name} className="mb-5 px-5">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-lg font-extrabold tracking-tight text-ink">
              {exercise.name}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {exercise.unit}
            </span>
          </div>
          <div className="mb-3 text-xs text-muted">{exercise.muscleGroup}</div>

          {exercise.sets.map((set, setIndex) => (
            <SetCard
              key={set.setNo}
              set={set}
              variant={state.variant}
              labels={{
                setWord: t.set_word,
                target: t.target,
                last: t.last,
                weight: t.weight,
                reps: t.reps,
                diagnostic: t.diagnostic,
              }}
              onWeightChange={(weight) =>
                dispatch({ type: "SET_WEIGHT", exerciseIndex, setIndex, weight })
              }
              onRepsChange={(reps) =>
                dispatch({ type: "SET_REPS", exerciseIndex, setIndex, reps })
              }
              onToggleDone={() =>
                dispatch({ type: "TOGGLE_DONE", exerciseIndex, setIndex })
              }
              onPrefill={() =>
                dispatch({ type: "PREFILL", exerciseIndex, setIndex })
              }
            />
          ))}
        </div>
      ))}

      <ErrorBanner message={error} />

      <FinishActionBar
        onCancel={() => router.back()}
        onFinish={handleFinish}
        // Disabled at 0 done sets - Finishing with nothing logged would
        // silently persist a degenerate zero-set session and, for a
        // plan-sourced draft, permanently delete the plan being replaced.
        disabled={isPending || progress.done === 0}
        finishLabel={
          <>
            {t.finish_btn} · {progress.done}/{progress.total}
          </>
        }
      />
    </div>
  );
}

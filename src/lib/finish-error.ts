import type { Dictionary } from "./i18n";
import type { FinishWorkoutResult } from "./actions";

/** Maps finishWorkout's machine-readable errorReason to a localized message
 * - shared by both logging screens (template and manual). */
export function resolveFinishErrorMessage(
  errorReason: FinishWorkoutResult["errorReason"],
  t: Dictionary,
): string {
  return errorReason === "invalid_payload"
    ? t.error_invalid_payload
    : t.error_save_failed;
}

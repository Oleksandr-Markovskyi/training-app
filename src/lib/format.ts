/** Converts one camelCase key segment into a display word ("saunaMinutes" ->
 * "sauna minutes"). Only the very first letter of the whole label gets
 * capitalized by the caller - a leading-uppercase segment (e.g. "RPE") must
 * not have a space inserted before its own first letter. */
function humanizeSegment(segment: string): string {
  return segment.replace(/(?<!^)([A-Z])/g, " $1").toLowerCase();
}

/** Converts a camelCase JSONB key (e.g. "saunaMinutes"), or a dotted path
 * from a flattened nested object (e.g. "bikeBefore.distanceKm"), into a
 * display label ("Sauna minutes" / "Bike before - Distance km"). Shared by
 * every component rendering a raw JSONB peripheral field (SessionDetail,
 * RecoveryCard, NutritionGrid). */
export function humanizeKey(key: string): string {
  const label = key.split(".").map(humanizeSegment).join(" - ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Formats a JSONB field value for display: booleans as checkmark/dash.
 * Nested objects/arrays must go through flattenEntries() first - by the
 * time a value reaches here it's expected to be a primitive. */
export function formatValue(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value ? "✓" : "-";
  return String(value);
}

/** Parses a number input's string value, treating an empty string as "no
 * value entered" rather than `Number("") === 0` - shared by every numeric
 * weight/reps input across the logging screens. */
export function parseNumberOrNull(value: string): number | null {
  return value === "" ? null : Number(value);
}

/**
 * Flattens one level of JSONB peripheral data into a flat [dottedKey, value]
 * list, recursing into nested plain objects (e.g. activity.bikeBefore =
 * {distanceKm, time, ...}) so formatValue never has to stringify an object.
 * Arrays are left as-is (formatValue will String() them, which is fine for
 * the short primitive arrays these JSONB fields actually contain).
 */
export function flattenEntries(
  data: Record<string, unknown>,
  prefix = "",
): [string, unknown][] {
  const result: [string, unknown][] = [];
  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      result.push(...flattenEntries(value as Record<string, unknown>, fullKey));
    } else {
      result.push([fullKey, value]);
    }
  }
  return result;
}

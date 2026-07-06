export const LANG_COOKIE = "lang";

export function isLang(value: string | undefined): value is "ru" | "en" | "de" {
  return value === "ru" || value === "en" || value === "de";
}

import { cookies } from "next/headers";
import { DEFAULT_LANG, type Lang } from "./i18n";
import { LANG_COOKIE, isLang } from "./lang-cookie";

/** Reads the active UI language from the request cookie (Server Components
 * can't use the client LangProvider context). Falls back to DEFAULT_LANG. */
export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}

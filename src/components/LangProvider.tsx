"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { dict, type Dictionary, type Lang } from "@/lib/i18n";
import { LANG_COOKIE } from "@/lib/lang-cookie";

const CYCLE: readonly Lang[] = ["ru", "en", "de"];

interface LangContextValue {
  lang: Lang;
  t: Dictionary;
  toggleLang: () => void;
}

const LangContext = createContext<LangContextValue | null>(null);

/** Client-side language state, seeded from the server-read cookie so first
 * paint isn't wrong. Toggling updates the cookie (so the next server render
 * picks it up) and refreshes the router to re-render Server Components. */
export function LangProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const router = useRouter();

  const toggleLang = useCallback(() => {
    setLang((current) => {
      const next = CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length];
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
      return next;
    });
  }, [router]);

  return (
    <LangContext.Provider value={{ lang, t: dict(lang), toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within a LangProvider");
  return ctx;
}

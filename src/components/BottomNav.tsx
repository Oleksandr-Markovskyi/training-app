"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/useLang";

const TABS = [
  { href: "/", icon: "▤", labelKey: "tab_log" as const },
  { href: "/analytics", icon: "◔", labelKey: "tab_analytics" as const },
  { href: "/plan", icon: "◈", labelKey: "tab_plan" as const },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLang();
  const showFab = pathname === "/";

  return (
    <div className="relative flex-shrink-0">
      {showFab ? (
        <div className="pointer-events-none absolute bottom-[calc(100%+4px)] left-0 right-0 flex justify-center">
          <Link
            href="/log"
            className="pointer-events-auto flex h-[52px] items-center gap-2 rounded-full bg-accent px-6 font-extrabold text-bg shadow-[0_14px_34px_rgba(200,255,47,0.35)]"
          >
            + {t.record_btn}
          </Link>
        </div>
      ) : null}
      <nav className="flex border-t border-white/10 bg-[#0a0b0d]/95 px-6 pb-6 pt-2.5 backdrop-blur-xl">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center gap-1 py-1 ${
                active ? "text-accent" : "text-muted"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-[11px] font-bold">{t[tab.labelKey]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

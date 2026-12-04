"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AccountLink } from "@/components/account/account-link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { HabitChip } from "@/components/habit/habit-panel";
import { LANGS, langFromPath, type LangCode } from "@/lib/langs";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  /** Other paths that belong to this item. */
  also?: string[];
  /** Sidebar only; on phones it sits in the top bar so the tab bar keeps five items. */
  sidebarOnly?: boolean;
};

const iconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Hôm nay",
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/lessons",
    label: "Bài học",
    icon: (
      <svg {...iconProps}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 5.5v16M9 8h7M9 12h5" />
      </svg>
    ),
  },
  {
    href: "/vocabulary",
    label: "Từ vựng",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="7" width="13" height="14" rx="2" />
        <path d="M8 3h11a2 2 0 0 1 2 2v12" />
        <path d="M7 15l2.5-5 2.5 5M7.8 13.5h3.4" />
      </svg>
    ),
  },
  {
    href: "/flashcards",
    label: "Ôn tập",
    also: ["/tests"],
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="6" width="14" height="14" rx="2" />
        <path d="M7 3h12a2 2 0 0 1 2 2v12" />
        <path d="M7 13l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/speaking",
    label: "Luyện nói",
    icon: (
      <svg {...iconProps}>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    ),
  },
  {
    href: "/guides",
    label: "Cẩm nang",
    sidebarOnly: true,
    icon: (
      <svg {...iconProps}>
        <path d="M12 6.5C10 5 7 4.5 4 5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z" />
        <path d="M12 6.5v14" />
      </svg>
    ),
  },
  {
    href: "/cau",
    label: "Tra câu",
    sidebarOnly: true,
    icon: (
      <svg {...iconProps}>
        <path d="M4 5h11a2 2 0 0 1 2 2v4M4 5v10l3-2h4" />
        <circle cx="16.5" cy="16.5" r="3.5" />
        <path d="M19 19l2.5 2.5" />
      </svg>
    ),
  },
];

/** Korean is being built: only its overview page exists so far. */
const KO_NAV: NavItem[] = [
  {
    href: "/ko",
    label: "Tổng quan",
    icon: (
      <svg {...iconProps}>
        <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    href: "/ko/hangul",
    label: "Bảng chữ",
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 8h4v4M8 16h8M15 8v5" />
      </svg>
    ),
  },
  {
    href: "/ko/grammar",
    label: "Ngữ pháp",
    icon: (
      <svg {...iconProps}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 5.5v16M9 8h7M9 12h5" />
      </svg>
    ),
  },
  {
    href: "/ko/vocabulary",
    label: "Từ vựng",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="7" width="13" height="14" rx="2" />
        <path d="M8 3h11a2 2 0 0 1 2 2v12" />
      </svg>
    ),
  },
];

const NAV_BY_LANG: Record<LangCode, NavItem[]> = { en: NAV_ITEMS, ko: KO_NAV };

function Brand({ lang }: { lang: LangCode }) {
  const name = LANGS[lang].name;
  return (
    <>
      <span>Vở</span>
      <span className="en ml-[0.3em] italic">{name[0].toLowerCase() + name.slice(1)}</span>
    </>
  );
}

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/" || item.href === "/ko") return pathname === item.href;
  return [item.href, ...(item.also ?? [])].some((p) => pathname.startsWith(p));
}

export function AppNav() {
  const pathname = usePathname();
  const lang = langFromPath(pathname);
  const items = NAV_BY_LANG[lang];
  const home = LANGS[lang].home;
  const swipe = pathname === "/swipe" || pathname === "/ko/swipe";

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-line bg-sheet lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-4 lg:py-8">
        <div className="mb-4 flex items-center justify-between">
        <Link
          href={home}
          className="inline-flex min-h-11 items-center rounded-md px-3 text-xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Brand lang={lang} />
        </Link>
        <HabitChip />
        </div>
        <div className="mb-8">
          <LanguageSwitcher />
        </div>
        <nav aria-label="Điều hướng chính">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                      active
                        ? "bg-accent/10 text-accent"
                        : "text-ink-soft hover:bg-line/50 hover:text-ink"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <AccountLink variant="sidebar" />
      </aside>

      {/* Mobile top bar */}
      {!swipe && <>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-1 border-b border-line bg-paper/90 px-2 pb-1.5 pt-[calc(0.375rem+env(safe-area-inset-top))] backdrop-blur min-[360px]:gap-3 min-[360px]:px-4 lg:hidden">
        <Link href={home} className="inline-flex min-h-11 items-center whitespace-nowrap text-base font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-accent sm:text-lg">
          <Brand lang={lang} />
        </Link>
        <div className="flex items-center gap-1">
          <HabitChip />
          <LanguageSwitcher compact />
          {items.filter((i) => i.sidebarOnly).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive(pathname, item) ? "page" : undefined}
              className={`inline-flex size-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                isActive(pathname, item) ? "bg-accent/10 text-accent" : "text-ink-soft hover:text-ink"
              }`}
            >
              {item.icon}
            </Link>
          ))}
          <AccountLink variant="topbar" />
        </div>
      </header>

      {/* Mobile bottom tab bar (hidden while a language has a single page) */}
      <nav
        hidden={items.length < 2}
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-sheet/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${items.filter((i) => !i.sidebarOnly).length}, minmax(0, 1fr))` }}>
          {items.filter((i) => !i.sidebarOnly).map((item) => {
            const active = isActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent ${
                    active ? "text-accent" : "text-ink-soft"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      </>}
    </>
  );
}

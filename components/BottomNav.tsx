"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AddIcon,
  DashboardIcon,
  HistoryIcon,
  ReferenceIcon,
} from "./icons";
import { useSettings } from "./settings";

const ITEMS = [
  { href: "/", labelKey: "nav.dashboard", Icon: DashboardIcon },
  { href: "/add", labelKey: "nav.add", Icon: AddIcon },
  { href: "/history", labelKey: "nav.history", Icon: HistoryIcon },
  { href: "/references", labelKey: "nav.references", Icon: ReferenceIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useSettings();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map(({ href, labelKey, Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                active ? "text-teal" : "text-faint hover:text-muted"
              }`}
            >
              <Icon className="h-6 w-6" />
              {t(labelKey)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

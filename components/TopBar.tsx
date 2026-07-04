"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS } from "@/lib/i18n";
import { useSettings } from "@/components/settings";
import { GearIcon, MoonIcon, SunIcon } from "@/components/icons";

export default function TopBar() {
  const { lang, setLang, theme, toggleTheme, t } = useSettings();
  const pathname = usePathname();
  const isDark = theme === "dark";
  const onSettings = pathname.startsWith("/settings");

  return (
    <div className="mb-3 flex items-center justify-end gap-2">
      {/* Language segmented toggle */}
      <div
        role="group"
        aria-label={t("settings.language")}
        className="flex items-center rounded-full border border-line bg-surface p-0.5"
      >
        {LANGS.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase transition-colors ${
              lang === l
                ? "bg-teal text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        aria-label={t(isDark ? "settings.theme.toLight" : "settings.theme.toDark")}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink"
      >
        {isDark ? (
          <SunIcon className="h-4 w-4" />
        ) : (
          <MoonIcon className="h-4 w-4" />
        )}
      </button>

      {/* Settings */}
      <Link
        href="/settings"
        aria-label={t("settings.gearAria")}
        className={`flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface transition-colors ${
          onSettings ? "text-teal" : "text-muted hover:text-ink"
        }`}
      >
        <GearIcon className="h-4 w-4" />
      </Link>
    </div>
  );
}

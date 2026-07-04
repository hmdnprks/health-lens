"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { translate, type Lang, type Theme, type Translator } from "@/lib/i18n";

// Settings (language + theme) persisted to localStorage, exposed through a
// module-level store + useSyncExternalStore. This keeps snapshots stable,
// avoids setState-in-effect, and syncs across tabs.

const LANG_KEY = "healthlens.lang";
const THEME_KEY = "healthlens.theme";

type State = { lang: Lang; theme: Theme };

// Server/hydration snapshot — must match the pre-hydration inline script
// defaults (Indonesian, light) to avoid hydration mismatches.
const SERVER_STATE: State = { lang: "id", theme: "light" };

let cache: State | null = null;
const listeners = new Set<() => void>();

function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  );
}

function load(): State {
  const storedLang = localStorage.getItem(LANG_KEY);
  const lang: Lang = storedLang === "en" || storedLang === "id" ? storedLang : "id";

  const storedTheme = localStorage.getItem(THEME_KEY);
  const theme: Theme =
    storedTheme === "dark" || storedTheme === "light"
      ? storedTheme
      : systemPrefersDark()
        ? "dark"
        : "light";

  return { lang, theme };
}

function ensure(): State {
  if (cache === null) cache = load();
  return cache;
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_KEY || e.key === THEME_KEY) {
      cache = null;
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): State {
  return ensure();
}

function getServerSnapshot(): State {
  return SERVER_STATE;
}

function update(next: Partial<State>) {
  cache = { ...ensure(), ...next };
  if (next.lang !== undefined) localStorage.setItem(LANG_KEY, next.lang);
  if (next.theme !== undefined) localStorage.setItem(THEME_KEY, next.theme);
  emit();
}

export function useSettings() {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setLang = useCallback((lang: Lang) => update({ lang }), []);
  const setTheme = useCallback((theme: Theme) => update({ theme }), []);
  const toggleTheme = useCallback(
    () => update({ theme: ensure().theme === "dark" ? "light" : "dark" }),
    [],
  );

  const t: Translator = useCallback(
    (key, params) => translate(state.lang, key, params),
    [state.lang],
  );

  return { ...state, setLang, setTheme, toggleTheme, t };
}

// Applies the current theme and language to <html>. Mutating the DOM in an
// effect is fine (it's an external system, not React state).
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { theme, lang } = useSettings();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("lang", lang);
  }, [theme, lang]);

  return <>{children}</>;
}

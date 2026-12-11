"use client";

import { useSyncExternalStore } from "react";
import { themeStorageKey } from "@/config/brand";

type Preference = "light" | "dark" | "system";

const listeners = new Set<() => void>();

function readPreference(): Preference {
  const stored = localStorage.getItem(themeStorageKey);
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

function emit() {
  listeners.forEach((listener) => listener());
}

function apply(preference: Preference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.themePreference = preference;
  root.style.colorScheme = dark ? "dark" : "light";
  localStorage.setItem(themeStorageKey, preference);
  emit();
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onScheme = () => {
    const current = localStorage.getItem(themeStorageKey);
    if (current === "system" || current === null) apply("system");
    else onStoreChange();
  };
  media.addEventListener("change", onScheme);
  window.addEventListener("storage", onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
    media.removeEventListener("change", onScheme);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as const);

  return (
    <div role="group" aria-label="Colour theme" className="flex border border-border">
      {(
        [
          ["light", "Light"],
          ["dark", "Dark"],
          ["system", "System"],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          data-value={value}
          data-active={preference === value ? "true" : "false"}
          aria-pressed={preference === value}
          className="theme-choice min-h-11 px-2.5 font-mono text-[11px]"
          onClick={() => apply(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { useAssistantStore } from "@/store/useAssistantStore";

export function ThemeToggle() {
  const darkMode = useAssistantStore((state) => state.darkMode);
  const setDarkMode = useAssistantStore((state) => state.setDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="rounded-xl border border-border bg-panel px-3 py-2 text-sm transition hover:scale-[1.02] hover:bg-slate-100 dark:hover:bg-slate-800"
      aria-label="Toggle theme"
    >
      <span className="inline-flex items-center gap-2">
        {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        {darkMode ? "Light" : "Dark"}
      </span>
    </button>
  );
}

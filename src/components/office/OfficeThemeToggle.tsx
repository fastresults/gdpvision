import { Moon, Sun } from "lucide-react";

import { OFFICE_THEME_COOKIE, type OfficeTheme } from "@/lib/office/theme.functions";

interface Props {
  theme: OfficeTheme;
  onChange: (next: OfficeTheme) => void;
}

export function OfficeThemeToggle({ theme, onChange }: Props) {
  const isDark = theme === "dark";

  const toggle = () => {
    const next: OfficeTheme = isDark ? "light" : "dark";
    if (typeof document !== "undefined") {
      document.cookie = `${OFFICE_THEME_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
    onChange(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to Light mode" : "Switch to Edit Suite Dark mode"}
      onClick={toggle}
      className="inline-flex items-center gap-1.5 rounded-full border border-line-200 bg-paper-100 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-800 transition-colors hover:border-ink-500 hover:text-ink-950 focus-visible:outline-2 focus-visible:outline-gold-500"
    >
      {isDark ? <Moon size={12} className="text-gold-500" /> : <Sun size={12} className="text-gold-500" />}
      <span>{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
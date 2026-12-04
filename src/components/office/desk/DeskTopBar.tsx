import { Link } from "@tanstack/react-router";
import { ArrowLeft, Mic, Send } from "lucide-react";
import { useState } from "react";

import { OfficeThemeToggle } from "@/components/office/OfficeThemeToggle";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";
import type { OfficeTheme } from "@/lib/office/theme.functions";

function initials(name: string): string {
  return name
    .replace(/^(Hon\.?|Dr\.?|Mr\.?|Mrs\.?|Ms\.?)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AskBar({
  onAsk,
  onTalk,
  className = "",
}: {
  onAsk: (prompt: string) => void;
  onTalk: () => void;
  className?: string;
}) {
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t) return;
        onAsk(t);
        setText("");
      }}
      className={`flex items-center gap-1 rounded-full border border-line-200 bg-paper-0 py-1 pl-4 pr-1 shadow-xs focus-within:border-gold-500 ${className}`}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Ask your assistant"
        placeholder="Ask, brief, draft or schedule anything…"
        className="min-w-0 flex-1 bg-transparent py-1 text-sm text-ink-950 placeholder:text-ink-400 focus:outline-hidden"
      />
      <button type="submit" disabled={!text.trim()} aria-label="Send" className="btn-ghost rounded-full p-2">
        <Send size={15} />
      </button>
      <button type="button" onClick={onTalk} className="btn-accent gap-1.5 rounded-full px-3.5 py-1.5 text-xs">
        <Mic size={14} /> Talk
      </button>
    </form>
  );
}

export function DeskTopBar({
  office,
  theme,
  onThemeChange,
  onAsk,
  onTalk,
}: {
  office: MinisterOfficePayload;
  theme: OfficeTheme;
  onThemeChange: (t: OfficeTheme) => void;
  onAsk: (prompt: string) => void;
  onTalk: () => void;
}) {
  const minister = office.ministry.ministerName ?? office.ministry.profile.name ?? null;
  const portrait = office.ministry.profile.portrait_url;
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(320px,520px)_auto]">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/console/$code/office"
          params={{ code: office.countryCode }}
          aria-label="All ministers"
          className="btn-ghost shrink-0 rounded-full p-2"
        >
          <ArrowLeft size={15} />
        </Link>
        {portrait ? (
          <img src={portrait} alt="" className="size-11 shrink-0 rounded-full border border-line-200 object-cover" />
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line-200 bg-paper-100 text-sm font-semibold text-ink-800">
            {initials(minister ?? office.ministry.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[11px] text-ink-500" suppressHydrationWarning>
            {greeting}
            {minister ? `, ${minister}` : ""} · {today}
          </p>
          <h1 className="truncate text-lg font-semibold leading-tight text-ink-950">{office.ministry.name}</h1>
        </div>
      </div>
      <AskBar onAsk={onAsk} onTalk={onTalk} className="hidden lg:flex" />
      <OfficeThemeToggle theme={theme} onChange={onThemeChange} />
    </div>
  );
}

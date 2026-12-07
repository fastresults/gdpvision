import { useState, type ReactNode } from "react";
import { PanelRightOpen } from "lucide-react";
import { usePresentationPhone } from "./usePresentationPhone";
import { PhoneSheet } from "./PhoneSheet";

/** Presentation-only phone adaptation; desktop retains its reserved right-edge tray. */
export function PhoneReadingTray({ enabled, title, children }: { enabled: boolean; title: string; children: ReactNode }) {
  const phone = usePresentationPhone();
  const [open, setOpen] = useState(false);
  if (!enabled || !phone) return children;
  return <div className="mt-4">
    <button type="button" className="btn-secondary w-full justify-between gap-3 text-left" onClick={() => setOpen(true)} aria-label="Open flow reading guide">
      <span>{title}</span><PanelRightOpen className="h-5 w-5 shrink-0" />
    </button>
    <PhoneSheet open={open} onClose={() => setOpen(false)} title={title}>{children}</PhoneSheet>
  </div>;
}
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Right-side detail panel rendered inside the office wrapper (no portal) so
 * the Light/Dark office theme tokens apply to its contents.
 */
export function DeskDrawer({
  open,
  title,
  wide = false,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close panel" onClick={onClose} className="absolute inset-0 bg-ink-950/30 backdrop-blur-[2px]" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`office-panel office-enter relative flex h-full w-full flex-col border-l border-line-200 bg-paper-50 shadow-2xl outline-hidden ${
          wide ? "max-w-4xl" : "max-w-xl"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line-200 bg-paper-0 px-5 py-3">
          <h2 className="truncate text-sm font-semibold text-ink-950">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn-ghost p-1.5">
            <X size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

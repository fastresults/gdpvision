import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { X } from "lucide-react";

/** Native modal: focus containment, Escape and focus restoration without a portal. */
export function PhoneSheet({ open, onClose, title, children, hideHeader = false, style }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  hideHeader?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog ref={ref} style={style} aria-labelledby={id} className="prs-phone-sheet public-site"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="flex h-full min-h-0 flex-col bg-paper-0 text-ink-950">
        {hideHeader ? <h2 id={id} className="sr-only">{title}</h2> : <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line-200 px-5 py-3">
          <h2 id={id} className="min-w-0 font-serif text-xl leading-snug">{title}</h2>
          <button type="button" onClick={onClose} className="btn-ghost h-11 w-11 shrink-0 p-0" aria-label="Close details">
            <X className="h-5 w-5" />
          </button>
        </header>}
        <div className={hideHeader ? "min-h-0 flex-1 overflow-hidden" : "prs-sheet-content min-h-0 flex-1 overflow-y-auto overscroll-contain p-5"}>{children}</div>
      </div>
    </dialog>
  );
}
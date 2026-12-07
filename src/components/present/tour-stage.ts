/**
 * One conductor for expanded tour players. A playing tour opens as a fixed window over
 * the page (its section keeps its layout), and this store remembers where the viewer was
 * so closing puts the page back exactly. Players never scroll the page themselves.
 */
interface ActiveStage {
  id: string;
  close: () => void;
  top: number;
}

let active: ActiveStage | null = null;

/** Jump without animation, even where the deck sets `scroll-behavior: smooth`. */
export function restoreScroll(top: number) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top, left: window.scrollX, behavior: "instant" });
  root.style.scrollBehavior = previous;
}

/** Claims the stage. A tour already open is closed first and its saved position is kept. */
export function openTourStage(id: string, close: () => void) {
  if (active?.id === id) {
    active.close = close;
    return;
  }
  const previous = active;
  active = { id, close, top: previous ? previous.top : window.scrollY };
  previous?.close();
}

/** Releases the stage and returns the page to where the viewer pressed play. */
export function closeTourStage(id: string) {
  if (active?.id !== id) return;
  const { top } = active;
  active = null;
  restoreScroll(top);
}

export function activeTourStage(): string | null {
  return active?.id ?? null;
}

import { useLocation } from "@tanstack/react-router";

/**
 * True when the current admin route is opened with `?present=1` for
 * full-screen sovereign briefing or tour capture.
 */
export function usePresentMode(): boolean {
  const location = useLocation();
  return (
    typeof location.searchStr === "string" &&
    new URLSearchParams(location.searchStr).get("present") === "1"
  );
}
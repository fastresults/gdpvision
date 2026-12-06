import { useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export const OWNER_NAME = "Adam Anderson";
export const OWNER_CREDIT = `${OWNER_NAME}, founder and creator of GDPVision.com`;

export type OwnershipNoticeVariant = "footer" | "compact" | "tour" | "print";

export function OwnershipNotice({
  variant = "footer",
  confidential,
  confidentialFor,
  className,
}: {
  variant?: OwnershipNoticeVariant;
  confidential?: boolean;
  confidentialFor?: string | null;
  className?: string;
}) {
  const year = new Date().getFullYear();

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "border-t border-line-100 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-ink-500",
          className,
        )}
      >
        &copy; {year} {OWNER_NAME} &middot; GDPVision&trade;
      </div>
    );
  }

  if (variant === "tour") {
    return (
      <div
        className={cn(
          "border-t border-line-100 bg-paper-50 px-4 py-1.5 font-mono text-[10px] tracking-[0.04em] text-ink-500",
          className,
        )}
      >
        Narrated tour &copy; {year} {OWNER_NAME} / GDPVision&trade;. All rights reserved.
      </div>
    );
  }

  if (variant === "print") {
    return (
      <footer
        className={cn(
          "mt-8 border-t border-line-200 pt-3 font-mono text-[9px] leading-relaxed text-ink-600",
          className,
        )}
      >
        &copy; {year} {OWNER_NAME}. GDPVision&trade; and all platform content, methods and designs
        are the intellectual property of {OWNER_CREDIT}. All rights reserved.
      </footer>
    );
  }

  return (
    <div
      className={cn(
        "font-mono text-[11px] leading-relaxed text-ink-600",
        className,
      )}
    >
      <p>
        &copy; {year} {OWNER_NAME}. GDPVision&trade; and all platform content, methods and designs
        are the intellectual property of {OWNER_CREDIT}. All rights reserved.
      </p>
      {confidential || confidentialFor ? (
        <p className="mt-1 text-ink-500">
          {confidentialFor
            ? `Confidential — prepared for ${confidentialFor}. Not for redistribution.`
            : "Confidential briefing — not for redistribution."}
        </p>
      ) : null}
    </div>
  );
}

const EXCLUDED_PREFIXES = ["/console", "/admin", "/present", "/b/", "/kiosk", "/account"];

/**
 * Site-wide public footer mounted in the root shell.
 * Automatically omitted on signed-in workspaces, kiosk views, and briefing decks
 * (which carry their own tailored ownership notices).
 */
export function PublicOwnershipFooter() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (EXCLUDED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <footer className="border-t border-line-200 bg-paper-50 print:hidden">
      <div className="mx-auto max-w-6xl px-6 py-5">
        <OwnershipNotice variant="footer" />
      </div>
    </footer>
  );
}
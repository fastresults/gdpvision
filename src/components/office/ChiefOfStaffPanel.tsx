import { useMemo } from "react";

import { DirectiveWorkspace } from "@/components/office/DirectiveWorkspace";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";
import { computeWeeklyDecisions } from "@/lib/office/priorities";

export { CONFIRMATION_PROMPT, STANDBY_PROMPT } from "@/components/office/DirectiveWorkspace";

/** The Minister's Desk assistant: the shared directive workflow, scoped to this desk's ministry. */
export function ChiefOfStaffPanel({
  office,
  urgentCount,
  initialRequest,
}: {
  office: MinisterOfficePayload;
  urgentCount: number;
  onTasksChanged: () => void;
  /** A request handed over from the desk's Ask bar or a tool button; `id` changes per request. */
  initialRequest?: { id: number; prompt?: string; voice?: boolean } | null;
}) {
  const priorities = useMemo(
    () => computeWeeklyDecisions(office, 5).map((d) => `${d.tag}: ${d.title}`.slice(0, 200)),
    [office],
  );
  return (
    <DirectiveWorkspace
      countryCode={office.countryCode}
      ministryId={office.ministry.id}
      ministryName={office.ministry.name}
      ministrySlug={office.ministry.slug}
      priorities={priorities}
      greeting={`Good day, Minister. ${
        urgentCount > 0
          ? `${urgentCount} priority item${urgentCount === 1 ? "" : "s"} need your attention today.`
          : "Your ministry board is clear."
      }`}
      {...(initialRequest !== undefined ? { initialRequest } : {})}
    />
  );
}

export type OfficeTaskStatus =
  | "proposed"
  | "awaiting_approval"
  | "running"
  | "done"
  | "failed"
  | "cancelled";

export type OfficeTaskKind =
  | "brain_query"
  | "sector_brief"
  | "scenario"
  | "investor_brief"
  | "press_statement"
  | "cabinet_note"
  | "pledge_review"
  | "external_action";

export type OfficeTask = {
  id: string;
  countryCode: string;
  ministryId: string;
  chamber: string;
  kind: string;
  title: string;
  status: OfficeTaskStatus;
  requestText: string;
  planSummary: string | null;
  resultSummary: string | null;
  resultPayload: { draft_markdown?: string };
  outputRef: string | null;
  requiresApproval: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type OfficeChamberLink = {
  code: string;
  label: string;
  shortLabel: string;
  slug: string;
};

export const OFFICE_CHAMBERS: readonly OfficeChamberLink[] = [
  { code: "01", label: "National Data Ledger", shortLabel: "Ledger", slug: "ledger" },
  { code: "02", label: "Sector Development", shortLabel: "Sectors", slug: "sectors" },
  { code: "03", label: "Policy Scenario Engine", shortLabel: "Scenarios", slug: "scenarios" },
  { code: "04", label: "Investment & FDI Studio", shortLabel: "Investment", slug: "investment" },
  { code: "05", label: "Confidence & Comms", shortLabel: "Comms", slug: "comms" },
  { code: "06", label: "Cabinet Decisions", shortLabel: "Cabinet", slug: "cabinet" },
  { code: "07", label: "Persona Lab", shortLabel: "Personas", slug: "personas" },
  { code: "08", label: "Mandate Delivery", shortLabel: "Mandate", slug: "mandate" },
  { code: "09", label: "Digital Government", shortLabel: "eGov", slug: "egov" },
  { code: "10", label: "Sector Growth Studio", shortLabel: "Studio", slug: "studio" },
] as const;

const ALLOWED_TRANSITIONS: Record<OfficeTaskStatus, readonly OfficeTaskStatus[]> = {
  proposed: ["running", "awaiting_approval", "cancelled"],
  awaiting_approval: ["running", "done", "cancelled"],
  running: ["done", "failed", "cancelled", "awaiting_approval"],
  done: [],
  failed: ["running", "cancelled"],
  cancelled: [],
};

export function canTransitionTaskStatus(from: OfficeTaskStatus, to: OfficeTaskStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

const WRITE_KINDS = new Set<string>(["external_action", "press_statement", "cabinet_note"]);

export function requiresOnScreenConfirmation(kind: string, explicitWrite?: boolean): boolean {
  return Boolean(explicitWrite) || WRITE_KINDS.has(kind);
}

export function bucketOfficeTasks(tasks: readonly OfficeTask[]): {
  needsYou: OfficeTask[];
  inFlight: OfficeTask[];
  done: OfficeTask[];
} {
  const needsYou: OfficeTask[] = [];
  const inFlight: OfficeTask[] = [];
  const done: OfficeTask[] = [];
  for (const task of tasks) {
    if (task.status === "awaiting_approval" || task.status === "proposed") {
      needsYou.push(task);
    } else if (task.status === "running") {
      inFlight.push(task);
    } else {
      done.push(task);
    }
  }
  return { needsYou, inFlight, done };
}
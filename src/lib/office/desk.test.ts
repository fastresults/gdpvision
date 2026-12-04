import { describe, expect, it } from "vitest";

import { buildAgenda, buildIncoming, buildOutgoing, computeDeskCounts, dayKey, groupOutgoing, type AgendaItem, type OutgoingItem } from "./desk";
import type { MinisterOfficePayload } from "./office.functions";
import type { OfficeTask } from "./tasks";

const NOW = new Date(2026, 11, 4, 9, 0, 0);

function makeOffice(overrides: Partial<MinisterOfficePayload> = {}): MinisterOfficePayload {
  return {
    countryCode: "ATG",
    ministry: {
      id: "m1",
      slug: "finance",
      name: "Ministry of Finance",
      ministerName: null,
      mandate: null,
      profile: {},
      programmes: [],
      sectorSharePct: 10,
      sectorCodes: [],
    },
    brief: { urgentCount: 0, signalCount: 0, cabinetCount: 0, highlights: [] },
    kpis: [],
    problems: [],
    deliverables: [],
    investments: [],
    signals: [],
    commsDrafts: [],
    cabinetItems: [],
    benchmarks: [],
    allMinistries: [],
    ...overrides,
  };
}

function task(overrides: Partial<OfficeTask>): OfficeTask {
  return {
    id: "t1",
    countryCode: "ATG",
    ministryId: "m1",
    chamber: "05",
    kind: "press_statement",
    title: "Task",
    status: "running",
    requestText: "",
    planSummary: null,
    resultSummary: null,
    resultPayload: {},
    outputRef: null,
    requiresApproval: false,
    approvedBy: null,
    approvedAt: null,
    createdBy: "u1",
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

describe("buildIncoming", () => {
  it("puts items needing the minister today ahead of this-week and information items", () => {
    const office = makeOffice({
      signals: [
        { id: "s1", title: "Old story", excerpt: null, url: null, publishedAt: "2026-11-01T00:00:00Z", state: "promoted" },
        { id: "s2", title: "Flagged story", excerpt: null, url: null, publishedAt: "2026-11-01T00:00:00Z", state: "flagged" },
      ],
      deliverables: [
        { id: "d1", title: "At-risk pledge", pledgeTitle: null, riskLevel: null, signedOff: false, budgetEnvelope: null, budgetCurrency: null, status: "at_risk" },
      ],
    });
    const items = buildIncoming(office, [task({ id: "a1", status: "awaiting_approval", title: "Sign PPP note" })], NOW);
    expect(items.map((i) => i.urgency)).toEqual(["today", "today", "week", "info"]);
    expect(items.slice(0, 2).map((i) => i.title).sort()).toEqual(["Flagged story", "Sign PPP note"]);
  });

  it("hides discarded, duplicate and errored press items", () => {
    const office = makeOffice({
      signals: [
        { id: "s1", title: "Dup", excerpt: null, url: null, publishedAt: null, state: "duplicate" },
        { id: "s2", title: "Gone", excerpt: null, url: null, publishedAt: null, state: "discarded" },
        { id: "s3", title: "Err", excerpt: null, url: null, publishedAt: null, state: "error" },
      ],
    });
    expect(buildIncoming(office, [], NOW)).toEqual([]);
  });

  it("treats a communication in review as an approval, not an outgoing item", () => {
    const office = makeOffice({
      commsDrafts: [
        {
          id: "c1",
          title: "Budget line",
          kind: "statement",
          channel: "press",
          draftState: "review",
          updatedAt: NOW.toISOString(),
          strategyId: null,
          signalId: null,
          audience: null,
          scheduledFor: null,
          publishedUrl: null,
          assignedReviewers: [],
          body: null,
        },
      ],
    });
    expect(buildIncoming(office, [], NOW).map((i) => i.source)).toEqual(["approval"]);
    expect(buildOutgoing(office, [])).toEqual([]);
  });

  it("marks a Cabinet item scheduled within a day as today and leaves decided items out", () => {
    const office = makeOffice({
      cabinetItems: [
        { id: "k1", title: "Fuel levy", status: "pending", readinessScore: null, recommendation: null, sessionTitle: "Cabinet", scheduledFor: new Date(NOW.getTime() + 3600_000).toISOString() },
        { id: "k2", title: "Done item", status: "decided", readinessScore: null, recommendation: null, sessionTitle: null, scheduledFor: null },
      ],
    });
    const items = buildIncoming(office, [], NOW);
    expect(items).toHaveLength(1);
    expect(items[0]?.urgency).toBe("today");
  });
});

describe("buildOutgoing", () => {
  it("shows running work as drafting and finished statements as ready, but keeps briefs out", () => {
    const out = buildOutgoing(makeOffice(), [
      task({ id: "r", status: "running", title: "Drafting" }),
      task({ id: "d", status: "done", title: "Statement", updatedAt: "2026-12-03T00:00:00Z" }),
      task({ id: "b", status: "done", kind: "brain_query", title: "Brief" }),
      task({ id: "x", status: "cancelled", title: "Cancelled" }),
    ]);
    expect(out.map((o) => [o.title, o.status])).toEqual([
      ["Drafting", "drafting"],
      ["Statement", "ready"],
    ]);
  });
});

describe("groupOutgoing", () => {
  const item = (over: Partial<OutgoingItem>): OutgoingItem => ({
    id: "comms-1",
    commsId: "1",
    status: "draft",
    title: "Protecting CBI stability",
    detail: "social · linkedin",
    chamber: "05",
    at: "2026-07-30T18:16:00Z",
    strategyId: "strat-1",
    signalId: "sig-1",
    channel: "linkedin",
    kind: "social",
    ...over,
  });

  it("groups channel versions sharing a strategyId into one campaign card with counts and stale flag", () => {
    const campaigns = groupOutgoing(
      [
        item({ id: "comms-1", commsId: "1", channel: "linkedin", at: "2026-07-30T18:16:00Z" }),
        item({ id: "comms-2", commsId: "2", channel: "x_thread", at: "2026-07-30T18:17:00Z" }),
        item({ id: "comms-3", commsId: "3", channel: "press_release", status: "sent", at: "2026-07-30T18:18:00Z" }),
      ],
      NOW,
    );
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0]?.counts).toEqual({ total: 3, drafting: 0, awaitingApproval: 0, draft: 2, ready: 0, sent: 1 });
    expect(campaigns[0]?.stale).toBe(true);
    expect(campaigns[0]?.duplicateIds).toEqual([]);
  });

  it("falls back to signalId then normalized title, and detects duplicate channels keeping the newest", () => {
    const campaigns = groupOutgoing(
      [
        item({ id: "comms-a", commsId: "a", strategyId: null, signalId: "sig-9", channel: "radio_60", at: "2026-12-03T12:00:00Z" }),
        item({ id: "comms-b", commsId: "b", strategyId: null, signalId: "sig-9", channel: "radio_60", at: "2026-12-02T12:00:00Z" }),
        item({ id: "comms-c", commsId: "c", strategyId: null, signalId: null, title: "Budget Brief — Press Release", channel: "press_release", at: "2026-12-04T09:00:00Z" }),
        item({ id: "comms-d", commsId: "d", strategyId: null, signalId: null, title: "Budget Brief — LinkedIn", channel: "linkedin", at: "2026-12-04T08:00:00Z" }),
      ],
      NOW,
    );
    expect(campaigns).toHaveLength(2);
    const budget = campaigns.find((c) => c.title === "Budget Brief");
    expect(budget?.versions).toHaveLength(2);
    expect(budget?.stale).toBe(false);
    const sigGroup = campaigns.find((c) => c.signalId === "sig-9");
    expect(sigGroup?.duplicateIds).toEqual(["b"]);
  });
});

describe("buildAgenda", () => {
  const today = dayKey(NOW);
  const tomorrow = dayKey(new Date(2026, 11, 5));
  const agenda: AgendaItem[] = [
    { id: "a1", kind: "meeting", title: "IMF call", notes: null, startsAt: new Date(2026, 11, 4, 11, 30).toISOString(), endsAt: null, dueOn: null, doneAt: null },
    { id: "a2", kind: "todo", title: "Sign Q4 plan", notes: null, startsAt: null, endsAt: null, dueOn: tomorrow, doneAt: null },
    { id: "a3", kind: "todo", title: "Finished", notes: null, startsAt: null, endsAt: null, dueOn: today, doneAt: NOW.toISOString() },
    { id: "a4", kind: "meeting", title: "Next month", notes: null, startsAt: new Date(2027, 0, 20, 9).toISOString(), endsAt: null, dueOn: null, doneAt: null },
  ];

  it("merges own meetings and dated Cabinet items into the right days and drops out-of-range meetings", () => {
    const office = makeOffice({
      cabinetItems: [
        { id: "k1", title: "Levy", status: "pending", readinessScore: null, recommendation: null, sessionTitle: "Cabinet", scheduledFor: new Date(2026, 11, 4, 9, 30).toISOString() },
      ],
    });
    const result = buildAgenda(office, agenda, NOW, 5);
    expect(result.days).toHaveLength(5);
    expect(result.days[0]?.entries.map((e) => e.title)).toEqual(["Cabinet: Levy", "IMF call", "Finished"]);
    expect(result.days[1]?.entries.map((e) => e.title)).toEqual(["Sign Q4 plan"]);
    expect(result.days.flatMap((d) => d.entries).some((e) => e.title === "Next month")).toBe(false);
  });

  it("lists only unfinished to-dos as open", () => {
    expect(buildAgenda(makeOffice(), agenda, NOW).openTodos.map((t) => t.title)).toEqual(["Sign Q4 plan"]);
  });
});

describe("computeDeskCounts", () => {
  it("counts signatures, today's meetings, P1 press, red KPIs and pledge delivery", () => {
    const office = makeOffice({
      signals: [{ id: "s", title: "x", excerpt: null, url: null, publishedAt: null, state: "flagged" }],
      deliverables: [
        { id: "1", title: "a", pledgeTitle: null, riskLevel: null, signedOff: true, budgetEnvelope: null, budgetCurrency: null, status: "on_track" },
        { id: "2", title: "b", pledgeTitle: null, riskLevel: null, signedOff: false, budgetEnvelope: null, budgetCurrency: null, status: "off_track" },
      ],
    });
    const incoming = buildIncoming(office, [task({ status: "awaiting_approval" })], NOW);
    const counts = computeDeskCounts(office, incoming, [
      { id: "m", kind: "meeting", title: "m", time: null, day: dayKey(NOW), done: false, own: true },
      { id: "t", kind: "todo", title: "t", time: null, day: dayKey(NOW), done: false, own: true },
    ]);
    expect(counts).toEqual({ needsSignature: 1, meetingsToday: 1, pressP1: 1, kpisOffTrack: 0, pledgesOnTrackPct: 50 });
  });
});

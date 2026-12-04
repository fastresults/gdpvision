/**
 * Pure assembly rules for the Minister's Desk: what arrives (Incoming),
 * what leaves (Outgoing), the diary (Today & This Week) and the five
 * headline counts. No I/O here so every rule is unit-tested.
 */
import type { MinisterOfficePayload } from "./office.functions";
import type { OfficeTask } from "./tasks";

export type DeskUrgency = "today" | "week" | "info";
export type IncomingSource = "approval" | "cabinet" | "press" | "brief" | "pledge";
export type OutgoingStatus = "drafting" | "awaiting_approval" | "draft" | "sent" | "ready";
export type AgendaKind = "meeting" | "todo" | "deadline";

export interface AgendaItem {
  id: string;
  kind: AgendaKind;
  title: string;
  notes: string | null;
  startsAt: string | null;
  endsAt: string | null;
  dueOn: string | null;
  doneAt: string | null;
}

export interface IncomingItem {
  id: string;
  source: IncomingSource;
  urgency: DeskUrgency;
  title: string;
  detail: string;
  at: string | null;
  actionLabel: string;
  taskId?: string;
  url?: string | null;
}

export interface OutgoingItem {
  id: string;
  status: OutgoingStatus;
  title: string;
  detail: string;
  chamber: string | null;
  at: string;
  taskId?: string;
  draftText?: string | null;
}

export interface AgendaEntry {
  id: string;
  kind: AgendaKind | "cabinet";
  title: string;
  /** ISO timestamp for timed entries, otherwise null (all-day / to-do). */
  time: string | null;
  /** YYYY-MM-DD the entry belongs to. */
  day: string;
  done: boolean;
  /** True when the entry comes from the minister's own diary (editable). */
  own: boolean;
}

export interface DeskCounts {
  needsSignature: number;
  meetingsToday: number;
  pressP1: number;
  kpisOffTrack: number;
  pledgesOnTrackPct: number | null;
}

const URGENCY_RANK: Record<DeskUrgency, number> = { today: 0, week: 1, info: 2 };
const DAY_MS = 86_400_000;
const P1_STATES = new Set(["flagged", "escalated", "pinned"]);
const HIDDEN_SIGNAL_STATES = new Set(["discarded", "duplicate", "error"]);
const CLOSED_CABINET = new Set(["approved", "completed", "closed", "decided"]);
const BRIEF_KINDS = new Set(["brain_query", "sector_brief", "scenario", "pledge_review"]);

/** Local calendar day (YYYY-MM-DD) for a date. */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function urgencyByDate(iso: string | null, now: Date): DeskUrgency {
  if (!iso) return "info";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "info";
  const diff = t - now.getTime();
  if (diff <= DAY_MS) return "today";
  if (diff <= 7 * DAY_MS) return "week";
  return "info";
}

function byUrgencyThenDate<T extends { urgency: DeskUrgency; at: string | null }>(a: T, b: T): number {
  const r = URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency];
  if (r !== 0) return r;
  return (b.at ?? "").localeCompare(a.at ?? "");
}

export function buildIncoming(
  office: MinisterOfficePayload,
  tasks: readonly OfficeTask[],
  now: Date = new Date(),
): IncomingItem[] {
  const items: IncomingItem[] = [];

  for (const t of tasks) {
    if (t.status === "awaiting_approval" || t.status === "proposed") {
      items.push({
        id: `task-${t.id}`,
        source: "approval",
        urgency: "today",
        title: t.title,
        detail: t.planSummary ?? t.resultSummary ?? `Chamber ${t.chamber} is waiting for your sign-off`,
        at: t.updatedAt,
        actionLabel: "Review",
        taskId: t.id,
      });
    } else if (t.status === "done" && BRIEF_KINDS.has(t.kind)) {
      const age = now.getTime() - new Date(t.updatedAt).getTime();
      if (age <= 7 * DAY_MS) {
        items.push({
          id: `brief-${t.id}`,
          source: "brief",
          urgency: "info",
          title: t.title,
          detail: t.resultSummary ?? `Prepared by Chamber ${t.chamber}`,
          at: t.updatedAt,
          actionLabel: "Read",
          taskId: t.id,
        });
      }
    }
  }

  for (const c of office.commsDrafts) {
    if ((c.draftState ?? "").toLowerCase() === "review") {
      items.push({
        id: `comms-${c.id}`,
        source: "approval",
        urgency: "today",
        title: c.title ?? "Communication awaiting approval",
        detail: [c.kind, c.channel].filter(Boolean).join(" · ") || "Awaiting your approval",
        at: c.updatedAt,
        actionLabel: "Review",
      });
    }
  }

  for (const c of office.cabinetItems) {
    if (CLOSED_CABINET.has((c.status ?? "").toLowerCase())) continue;
    items.push({
      id: `cabinet-${c.id}`,
      source: "cabinet",
      urgency: c.scheduledFor ? urgencyByDate(c.scheduledFor, now) : "week",
      title: c.title,
      detail: c.sessionTitle ?? "Pending Cabinet decision",
      at: c.scheduledFor,
      actionLabel: "Prepare",
    });
  }

  for (const s of office.signals) {
    const state = (s.state ?? "").toLowerCase();
    if (HIDDEN_SIGNAL_STATES.has(state)) continue;
    const isP1 = P1_STATES.has(state);
    const fresh = s.publishedAt ? now.getTime() - new Date(s.publishedAt).getTime() <= 2 * DAY_MS : false;
    items.push({
      id: `press-${s.id}`,
      source: "press",
      urgency: isP1 ? "today" : fresh ? "week" : "info",
      title: s.title,
      detail: s.excerpt ?? "Press coverage",
      at: s.publishedAt,
      actionLabel: "Respond",
      url: s.url,
    });
  }

  for (const d of office.deliverables) {
    if (d.status === "on_track") continue;
    items.push({
      id: `pledge-${d.id}`,
      source: "pledge",
      urgency: d.status === "off_track" ? "today" : "week",
      title: d.title,
      detail: `${d.status === "off_track" ? "Off track" : "At risk"}${d.pledgeTitle ? ` · ${d.pledgeTitle}` : ""}`,
      at: null,
      actionLabel: "Review",
    });
  }

  return items.sort(byUrgencyThenDate);
}

export function buildOutgoing(
  office: MinisterOfficePayload,
  tasks: readonly OfficeTask[],
): OutgoingItem[] {
  const items: OutgoingItem[] = [];

  for (const t of tasks) {
    if (t.status === "cancelled" || t.status === "failed") continue;
    if (t.status === "running") {
      items.push({
        id: `task-${t.id}`,
        status: "drafting",
        title: t.title,
        detail: t.planSummary ?? "In progress",
        chamber: t.chamber,
        at: t.updatedAt,
        taskId: t.id,
      });
    } else if (t.status === "done" && !BRIEF_KINDS.has(t.kind)) {
      items.push({
        id: `task-${t.id}`,
        status: t.approvedAt ? "sent" : "ready",
        title: t.title,
        detail: t.resultSummary ?? "Ready",
        chamber: t.chamber,
        at: t.updatedAt,
        taskId: t.id,
        draftText: t.resultPayload.draft_markdown ?? null,
      });
    }
  }

  for (const c of office.commsDrafts) {
    const state = (c.draftState ?? "").toLowerCase();
    if (state === "review") continue; // shown in Incoming for approval
    const sent = state === "published" || state === "released" || state === "sent";
    items.push({
      id: `comms-${c.id}`,
      status: sent ? "sent" : "draft",
      title: c.title ?? "Untitled communication",
      detail: [c.kind, c.channel].filter(Boolean).join(" · ") || "Communication",
      chamber: "05",
      at: c.updatedAt,
    });
  }

  return items.sort((a, b) => b.at.localeCompare(a.at));
}

function timeOrder(iso: string | null): number {
  if (!iso) return Number.POSITIVE_INFINITY;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
}

/** Merge the minister's own diary with dated Cabinet items for `days` days from `now`. */
export function buildAgenda(
  office: MinisterOfficePayload,
  agenda: readonly AgendaItem[],
  now: Date = new Date(),
  days = 5,
): { days: Array<{ day: string; entries: AgendaEntry[] }>; openTodos: AgendaEntry[] } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const keys: string[] = [];
  for (let i = 0; i < days; i += 1) keys.push(dayKey(new Date(start.getTime() + i * DAY_MS)));
  const inRange = new Set(keys);
  const todayKey = keys[0] ?? dayKey(now);

  const entries: AgendaEntry[] = [];
  const openTodos: AgendaEntry[] = [];

  for (const a of agenda) {
    const day = a.startsAt ? dayKey(new Date(a.startsAt)) : (a.dueOn ?? todayKey);
    const entry: AgendaEntry = {
      id: a.id,
      kind: a.kind,
      title: a.title,
      time: a.startsAt,
      day,
      done: a.doneAt !== null,
      own: true,
    };
    if (a.kind === "todo") {
      if (!entry.done) openTodos.push(entry);
      if (a.dueOn && inRange.has(day)) entries.push(entry);
    } else if (inRange.has(day)) {
      entries.push(entry);
    }
  }

  for (const c of office.cabinetItems) {
    if (!c.scheduledFor || CLOSED_CABINET.has((c.status ?? "").toLowerCase())) continue;
    const day = dayKey(new Date(c.scheduledFor));
    if (!inRange.has(day)) continue;
    entries.push({
      id: `cabinet-${c.id}`,
      kind: "cabinet",
      title: c.sessionTitle ? `${c.sessionTitle}: ${c.title}` : c.title,
      time: c.scheduledFor,
      day,
      done: false,
      own: false,
    });
  }

  openTodos.sort((a, b) => {
    // overdue / today first
    return a.day < b.day ? -1 : a.day > b.day ? 1 : 0;
  });

  return {
    days: keys.map((day) => ({
      day,
      entries: entries
        .filter((e) => e.day === day)
        .sort((a, b) => timeOrder(a.time) - timeOrder(b.time)),
    })),
    openTodos,
  };
}

export function computeDeskCounts(
  office: MinisterOfficePayload,
  incoming: readonly IncomingItem[],
  agendaToday: readonly AgendaEntry[],
): DeskCounts {
  const total = office.deliverables.length;
  const onTrack = office.deliverables.filter((d) => d.status === "on_track").length;
  return {
    needsSignature: incoming.filter((i) => i.source === "approval").length,
    meetingsToday: agendaToday.filter((e) => e.kind === "meeting" || e.kind === "cabinet").length,
    pressP1: office.signals.filter((s) => P1_STATES.has((s.state ?? "").toLowerCase())).length,
    kpisOffTrack: office.kpis.filter((k) => k.rag === "red").length,
    pledgesOnTrackPct: total > 0 ? Math.round((onTrack / total) * 100) : null,
  };
}

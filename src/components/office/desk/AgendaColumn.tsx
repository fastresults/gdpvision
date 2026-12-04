import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { createAgendaItem, deleteAgendaItem, setAgendaItemDone } from "@/lib/office/agenda.functions";
import { dayKey, type AgendaEntry } from "@/lib/office/desk";

import { DeskPanel, EmptyNote } from "./deskUi";

const KIND_BAR: Record<AgendaEntry["kind"], string> = {
  meeting: "bg-gold-500",
  cabinet: "bg-signal-negative",
  todo: "bg-ink-400",
  deadline: "bg-signal-caution",
};

function weekdayShort(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, { weekday: "short" });
}

function dayNumber(day: string): string {
  return String(Number(day.split("-")[2] ?? "0"));
}

function timeLabel(iso: string | null): string {
  if (!iso) return "All day";
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export function AgendaColumn({
  countryCode,
  ministryId,
  days,
  openTodos,
  queryKey,
}: {
  countryCode: string;
  ministryId: string;
  days: Array<{ day: string; entries: AgendaEntry[] }>;
  openTodos: AgendaEntry[];
  queryKey: readonly unknown[];
}) {
  const queryClient = useQueryClient();
  const createFn = useServerFn(createAgendaItem);
  const doneFn = useServerFn(setAgendaItemDone);
  const deleteFn = useServerFn(deleteAgendaItem);

  const todayKey = days[0]?.day ?? dayKey(new Date());
  const [selected, setSelected] = useState(todayKey);
  const [adding, setAdding] = useState<null | "meeting" | "todo">(null);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("09:00");

  const refresh = () => void queryClient.invalidateQueries({ queryKey });

  const createMut = useMutation({
    mutationFn: createFn,
    onSuccess: () => {
      setTitle("");
      setAdding(null);
      refresh();
    },
    onError: () => toast.error("Could not save to the diary."),
  });
  const doneMut = useMutation({ mutationFn: doneFn, onSuccess: refresh });
  const deleteMut = useMutation({ mutationFn: deleteFn, onSuccess: refresh });

  const selectedDay = days.find((d) => d.day === selected) ?? days[0];
  const timed = (selectedDay?.entries ?? []).filter((e) => e.kind !== "todo");
  const isToday = selected === todayKey;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || !adding) return;
    if (adding === "meeting") {
      const [hh, mm] = time.split(":").map(Number);
      const [y, mo, d] = selected.split("-").map(Number);
      const start = new Date(y ?? 2000, (mo ?? 1) - 1, d ?? 1, hh ?? 9, mm ?? 0);
      createMut.mutate({ data: { countryCode, ministryId, kind: "meeting", title: t, startsAt: start.toISOString() } });
    } else {
      createMut.mutate({ data: { countryCode, ministryId, kind: "todo", title: t, dueOn: selected } });
    }
  };

  return (
    <DeskPanel
      title={isToday ? "Today & this week" : `Diary · ${weekdayShort(selected)} ${dayNumber(selected)}`}
      icon={<CalendarDays size={12} />}
      className="h-full"
      aside={
        <div className="flex gap-1">
          <button type="button" onClick={() => setAdding(adding === "meeting" ? null : "meeting")} className="btn-ghost gap-1 px-2 py-0.5 text-[11px]">
            <Plus size={11} /> Meeting
          </button>
          <button type="button" onClick={() => setAdding(adding === "todo" ? null : "todo")} className="btn-ghost gap-1 px-2 py-0.5 text-[11px]">
            <Plus size={11} /> To-do
          </button>
        </div>
      }
    >
      {/* Five-day strip */}
      <div className="grid grid-cols-5 gap-1 px-3 pt-3" role="tablist" aria-label="Choose a day">
        {days.map((d) => {
          const active = d.day === selected;
          return (
            <button
              key={d.day}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(d.day)}
              className={`flex flex-col items-center rounded-lg border py-1.5 transition-colors ${
                active ? "border-gold-500 bg-paper-100" : "border-transparent hover:border-line-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-[0.12em] text-ink-500">{weekdayShort(d.day)}</span>
              <span className={`text-base font-semibold tabular-nums ${active ? "text-ink-950" : "text-ink-700"}`}>
                {dayNumber(d.day)}
              </span>
              <span className="mt-0.5 flex h-1.5 gap-0.5">
                {d.entries.filter((e) => !e.done).slice(0, 4).map((e) => (
                  <span key={e.id} className={`size-1.5 rounded-full ${KIND_BAR[e.kind]}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {adding && (
        <form onSubmit={submit} className="mx-3 mt-3 flex items-center gap-1.5 rounded-lg border border-gold-500 bg-paper-50 p-1.5">
          {adding === "meeting" && (
            <input
              type="time"
              aria-label="Meeting time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-[88px] shrink-0 rounded border border-line-200 bg-paper-0 px-1.5 py-1 text-xs text-ink-950"
            />
          )}
          <input
            autoFocus
            aria-label={adding === "meeting" ? "Meeting title" : "To-do"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder={adding === "meeting" ? `Meeting on ${weekdayShort(selected)}…` : `To-do for ${weekdayShort(selected)}…`}
            className="min-w-0 flex-1 rounded border border-line-200 bg-paper-0 px-2 py-1 text-xs text-ink-950 placeholder:text-ink-400"
          />
          <button type="submit" disabled={!title.trim() || createMut.isPending} className="btn-primary px-2.5 py-1 text-[11px]">
            Add
          </button>
        </form>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {/* Timeline */}
        {timed.length === 0 ? (
          <EmptyNote>No meetings {isToday ? "today" : "this day"}. Add one, or ask the assistant to schedule.</EmptyNote>
        ) : (
          <ol className="mt-3 space-y-1.5">
            {timed.map((e) => (
              <li key={e.id} className="group grid grid-cols-[52px_4px_minmax(0,1fr)_auto] items-center gap-2.5">
                <span className="text-right text-[11px] tabular-nums text-ink-500">{timeLabel(e.time)}</span>
                <span className={`h-8 rounded-full ${KIND_BAR[e.kind]}`} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink-950">{e.title}</span>
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-400">
                    {e.kind === "cabinet" ? "Cabinet" : e.kind === "deadline" ? "Deadline" : "Meeting"}
                  </span>
                </span>
                {e.own && (
                  <button
                    type="button"
                    aria-label={`Remove ${e.title}`}
                    onClick={() => deleteMut.mutate({ data: { id: e.id } })}
                    className="btn-ghost p-1 opacity-60 group-hover:opacity-100"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}

        {/* To-do list */}
        <div className="mt-4 border-t border-line-100 pt-3">
          <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-500">
            To-do <span className="tabular-nums text-ink-400">{openTodos.length}</span>
          </h3>
          {openTodos.length === 0 ? (
            <p className="text-xs text-ink-500">All clear. Add a to-do to keep track of what you must do.</p>
          ) : (
            <ul className="space-y-1">
              {openTodos.slice(0, 8).map((t) => {
                const overdue = t.day < todayKey;
                return (
                  <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={false}
                      aria-label={`Mark "${t.title}" done`}
                      onClick={() => doneMut.mutate({ data: { id: t.id, done: true } })}
                      className="grid size-4 place-items-center rounded border border-line-200 text-transparent transition-colors hover:border-signal-positive hover:text-signal-positive"
                    >
                      <Check size={11} />
                    </button>
                    <span className="truncate text-[13px] text-ink-900">{t.title}</span>
                    <span className={`text-[11px] tabular-nums ${overdue ? "text-signal-negative" : "text-ink-400"}`}>
                      {t.day === todayKey ? "Today" : overdue ? "Overdue" : weekdayShort(t.day)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </DeskPanel>
  );
}

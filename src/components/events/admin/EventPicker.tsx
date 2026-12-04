import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminListEvents } from "@/lib/events/admin.functions";

/** Dropdown of live (non-archived) editions shared by the Events Admin tools. */
export function EventPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const fn = useServerFn(adminListEvents);
  const q = useQuery({ queryKey: ["admin", "events"], queryFn: () => fn() });
  return (
    <label className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-600">
      Edition
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-[280px] border border-line-200 bg-paper-0 px-3 py-2 font-sans text-[14px] normal-case tracking-normal text-ink-950 focus:border-ink-950 focus:outline-hidden"
      >
        <option value="">Choose an edition…</option>
        {(q.data ?? []).map((e) => (
          <option key={e.id} value={e.id}>{e.title}</option>
        ))}
      </select>
    </label>
  );
}

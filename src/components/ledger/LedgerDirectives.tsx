// The Chief of Staff inside the Ledger drawer: the same workflow as the Minister's Desk, filed under a chosen ministry.

import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import { DirectiveWorkspace } from "@/components/office/DirectiveWorkspace";
import { listDirectiveMinistries } from "@/lib/office/directives/directives.functions";

const storageKey = (countryCode: string) => `ledger-directive-ministry:${countryCode.toUpperCase()}`;

export default function LedgerDirectives({
  countryCode,
  onQuickQuestion,
  onAttention,
}: {
  countryCode: string;
  onQuickQuestion: (question: string) => void;
  onAttention: (waiting: boolean) => void;
}) {
  const fetchMinistries = useServerFn(listDirectiveMinistries);
  const ministries = useQuery({
    queryKey: ["directive-ministries", countryCode],
    queryFn: () => fetchMinistries({ data: { countryCode } }),
    staleTime: 5 * 60_000,
  });
  const [chosen, setChosen] = useState<string | null>(null);

  // Remember the last ministry chosen for this country on this device.
  useEffect(() => {
    setChosen(window.localStorage.getItem(storageKey(countryCode)));
  }, [countryCode]);

  const list = ministries.data?.ministries ?? [];
  const active = list.find((m) => m.id === chosen) ?? list[0] ?? null;

  if (ministries.isPending) return <p role="status" className="text-xs text-ink-500">Loading your ministries…</p>;
  if (ministries.isError) {
    return (
      <p role="alert" className="text-xs text-signal-red">
        Your ministries could not be loaded. Please close and reopen this panel.
      </p>
    );
  }
  if (!active) {
    return (
      <p role="status" className="rounded border border-line-200 bg-paper-50 p-3 text-xs text-ink-700">
        My work is filed under a ministry, and you do not have access to a ministry in this country yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-xs text-ink-700">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">For ministry</span>
        <select
          value={active.id}
          onChange={(e) => {
            setChosen(e.target.value);
            window.localStorage.setItem(storageKey(countryCode), e.target.value);
          }}
          className="mt-1 w-full rounded border border-line-200 bg-paper-0 px-2 py-2 text-sm text-ink-950 focus:border-gold-500 focus:outline-hidden"
        >
          {list.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-[11px] text-ink-500">
          Drafts are saved to this ministry's library. Nothing is published without its sign-off.
        </span>
      </label>
      <DirectiveWorkspace
        key={active.id}
        embedded
        eyebrow="Chief of Staff"
        onQuickQuestion={onQuickQuestion}
        onAttention={onAttention}
        countryCode={countryCode}
        ministryId={active.id}
        ministryName={active.name}
        ministrySlug={active.slug}
      />
    </div>
  );
}

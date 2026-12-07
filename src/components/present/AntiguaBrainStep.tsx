import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  BrainConstellation,
  type BrainFilter,
  type BrainRow,
} from "@/components/country-data/BrainConstellation";
import { listAllMemory } from "@/lib/country-data/manage.functions";
import { getCountryBrainShape } from "@/lib/present/corpus-snapshot.functions";
import { DEMO_COUNTRY } from "@/lib/present/chambers";
import { cn } from "@/lib/utils";
import { TourPlayer } from "./TourPlayer";

/** Antigua's real Second Brain, enlarged, beside the live data-source switches. */
function useIsAdmin() {
  return useQuery({
    queryKey: ["present", "is-admin"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data: ok } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      return Boolean(ok);
    },
    staleTime: 5 * 60_000,
  }).data;
}

export function AntiguaBrainStep() {
  const [wide, setWide] = useState(false);
  const [filter, setFilter] = useState<BrainFilter>({ country: DEMO_COUNTRY });
  const admin = useIsAdmin();
  const fullFn = useServerFn(listAllMemory);
  const full = useQuery({
    queryKey: ["present", "brain-full", DEMO_COUNTRY],
    queryFn: async () =>
      ((await fullFn()) as BrainRow[]).filter((r) => r.scope_key === DEMO_COUNTRY),
    enabled: admin === true,
    staleTime: 5 * 60_000,
  });
  const shape = useQuery({
    queryKey: ["present", "brain-shape", DEMO_COUNTRY],
    queryFn: () => getCountryBrainShape({ data: { country: DEMO_COUNTRY } }),
    staleTime: 10 * 60_000,
  });
  const rows: BrainRow[] = (admin && full.data) || shape.data || [];

  return (
    <div className="w-full min-w-0 lg:pl-24">
      <div className={cn("mx-auto w-full max-w-[980px] min-w-0", wide && "hidden")}>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
          05 · Antigua &amp; Barbuda · the Second Brain
        </div>
        <h2 className="mt-3 font-display text-[clamp(1.9rem,3.2vw,3rem)] leading-[1.04] tracking-tight text-ink-950">
          Antigua &amp; Barbuda, live today.
        </h2>
        <p className="mt-3 max-w-2xl text-[clamp(1rem,1.2vw,1.12rem)] leading-[1.5] text-ink-700">
          Every circle is a national sector; every dot is a sourced record the government can check
          and act on.
        </p>
        <div className="mx-auto mt-4 w-full max-w-[520px]">
          {rows.length > 0 ? (
            <BrainConstellation
              rows={rows}
              mode="single"
              centerLabel={DEMO_COUNTRY}
              filter={filter}
              onFilter={(f) => setFilter({ ...f, country: DEMO_COUNTRY })}
              isolated
            />
          ) : (
            <div className="flex aspect-square items-center justify-center font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              Loading the Second Brain…
            </div>
          )}
        </div>
      </div>
      <div
        className={cn(
          "prs-rise mx-auto mt-8 w-full max-w-[980px] min-w-0",
          wide && "max-w-[1400px]",
        )}
        style={{ animationDelay: "200ms" }}
      >
        <TourPlayer
          cardKey="present:antigua-brain"
          livePath={`/admin/countries/${DEMO_COUNTRY}/onboard`}
          title="Building the national record"
          wide={wide}
          onWide={() => setWide(true)}
          onNarrow={() => setWide(false)}
          onPlaybackChange={(isPlaying) => setWide(isPlaying)}
        />
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
          Guided walkthrough — see how verified national records assemble and feed all ten Chambers.
        </p>
      </div>
    </div>
  );
}

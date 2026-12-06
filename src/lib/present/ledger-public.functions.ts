// @domain present
// @tables —
// @ui src/components/ledger/LedgerShowcase.tsx; src/components/present/PresentDeck.tsx; src/routes/b.$token_.ledger.tsx

/**
 * @domain present
 * @tables briefing_links, briefing_proposals, countries, country_sectors, country_kpis, country_kpi_points, country_capital_flows, country_source_chunks, sector_dossiers, memory_objects
 * @ui PresentDeck, LedgerShowcase, AskTheLedger
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { InstanceOverview, LedgerAnswer } from "@/lib/ledger.functions";
import type { VizOverview } from "@/lib/country-viz/viz.functions";
import type { CapitalFlowsOverview } from "@/lib/country-viz/flows.functions";

const TokenOptionalInput = z.object({
  token: z.string().max(128).optional(),
});

const SectorInput = z.object({
  sectorCode: z.string().min(2).max(32),
  token: z.string().max(128).optional(),
});

const FlowsInput = z.object({
  period: z.string().max(32).optional(),
  token: z.string().max(128).optional(),
});

const AskBriefingInput = z.object({
  question: z.string().min(2).max(1000),
  sectorCode: z.string().max(32).optional(),
  token: z.string().max(128).optional(),
});

const TranscribeBriefingInput = z.object({
  base64: z.string().min(10),
  mime: z.string().min(3).max(64),
  token: z.string().max(128).optional(),
});

export const getBriefingLedgerOverview = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => TokenOptionalInput.parse(d ?? {}))
  .handler(async ({ data }): Promise<InstanceOverview> => {
    const { requireBriefingOrAdminAccess, loadAtgInstanceOverview } = await import("./ledger-public.server");
    await requireBriefingOrAdminAccess(data.token);
    return loadAtgInstanceOverview();
  });

export const getBriefingVizOverview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => TokenOptionalInput.parse(d ?? {}))
  .handler(async ({ data }): Promise<VizOverview> => {
    const { requireBriefingOrAdminAccess, loadAtgVizOverview } = await import("./ledger-public.server");
    await requireBriefingOrAdminAccess(data.token);
    return loadAtgVizOverview();
  });

export const getBriefingSectorEvidence = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SectorInput.parse(d))
  .handler(async ({ data }) => {
    const { requireBriefingOrAdminAccess, loadAtgSectorEvidence } = await import("./ledger-public.server");
    await requireBriefingOrAdminAccess(data.token);
    return loadAtgSectorEvidence(data.sectorCode);
  });

export const getBriefingCapitalFlows = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => FlowsInput.parse(d ?? {}))
  .handler(async ({ data }): Promise<CapitalFlowsOverview> => {
    const { requireBriefingOrAdminAccess, loadAtgCapitalFlows } = await import("./ledger-public.server");
    await requireBriefingOrAdminAccess(data.token);
    return loadAtgCapitalFlows(data.period);
  });

export const askBriefingLedger = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => AskBriefingInput.parse(d))
  .handler(async ({ data }): Promise<LedgerAnswer> => {
    const { requireBriefingOrAdminAccess, consumeBriefingAskQuota, runAtgAskTheLedger } = await import(
      "./ledger-public.server"
    );
    const access = await requireBriefingOrAdminAccess(data.token);
    if (access.kind === "briefing") {
      await consumeBriefingAskQuota(access.linkId, access.proposalSlot);
    }
    return runAtgAskTheLedger(data.question, data.sectorCode);
  });

export const transcribeBriefingAudio = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => TranscribeBriefingInput.parse(d))
  .handler(async ({ data }): Promise<{ text: string }> => {
    const { requireBriefingOrAdminAccess, runAtgTranscribeAudio } = await import("./ledger-public.server");
    await requireBriefingOrAdminAccess(data.token);
    return runAtgTranscribeAudio(data.base64, data.mime);
  });
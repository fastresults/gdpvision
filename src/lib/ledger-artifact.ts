// Client-safe shapes for "Expand this finding" documents drafted from a Ledger answer.
import { z } from "zod";

export const ARTIFACT_KINDS = [
  "policy_memo",
  "exec_brief",
  "press_release",
  "talking_points",
  "op_ed",
] as const;
export type LedgerArtifactKind = (typeof ARTIFACT_KINDS)[number];

export const ArtifactRequestFields = {
  artifact: z.enum(ARTIFACT_KINDS),
  sourceQuestion: z.string().min(2).max(2000),
  sourceAnswer: z.string().min(3).max(20000),
  citations: z
    .array(
      z.object({
        n: z.number(),
        kind: z.string().optional(),
        title: z.string().optional().nullable(),
        url: z.string().optional().nullable(),
        org: z.string().optional().nullable(),
        excerpt: z.string().optional().nullable(),
      }),
    )
    .max(40)
    .default([]),
  refinement: z.string().max(500).optional(),
};

const ArtifactRequest = z.object(ArtifactRequestFields);
export type ArtifactRequest = z.infer<typeof ArtifactRequest>;

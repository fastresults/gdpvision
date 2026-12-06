import { describe, expect, it } from "vitest";
import { CHAMBERS } from "@/lib/chambers";
import {
  ACTIVATION_EVENTS,
  ACTIVATION_TIERS,
  ECOSYSTEM_EDGES,
  ECOSYSTEM_GROUPS,
  ECOSYSTEM_WALKTHROUGH,
  getWiringChildren,
  getWiringNodeById,
  getWiringNodes,
} from "@/lib/present/platform-wiring";

describe("platform wiring schematic catalogue", () => {
  it("resolves every feedsFrom and feedsTo id to an existing node", () => {
    const nodes = getWiringNodes();
    const ids = new Set(nodes.map((n) => n.id));

    for (const node of nodes) {
      for (const src of node.feedsFrom) {
        expect(ids.has(src), `${node.id}.feedsFrom references unknown id "${src}"`).toBe(true);
      }
      for (const dst of node.feedsTo) {
        expect(ids.has(dst), `${node.id}.feedsTo references unknown id "${dst}"`).toBe(true);
      }
      if (node.parentId !== null) {
        const parent = getWiringNodeById(node.parentId);
        expect(parent, `${node.id}.parentId "${node.parentId}" must exist`).toBeDefined();
        expect(parent?.level).toBe(1);
      }
    }
  });

  it("includes every Chamber 01–10 with matching titles and at least 3 working parts", () => {
    const chamberNodes = getWiringChildren("chambers");
    expect(chamberNodes).toHaveLength(CHAMBERS.length);

    for (const chamber of CHAMBERS) {
      const node = getWiringNodeById(`chamber-${chamber.index}`);
      expect(node, `Missing node for Chamber ${chamber.index}`).toBeDefined();
      expect(node?.title).toBe(chamber.title);
      expect(node?.parts.length ?? 0).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps every ecosystem connection valid and reachable from the Second Brain within one hop", () => {
    const groupIds = new Set(ECOSYSTEM_GROUPS.map((g) => g.id));
    expect(groupIds.has("brain")).toBe(true);

    for (const group of ECOSYSTEM_GROUPS) {
      expect(
        getWiringNodeById(group.drillNodeId),
        `Ecosystem group "${group.id}" drillNodeId "${group.drillNodeId}" must exist`,
      ).toBeDefined();
    }

    const adj = new Map<string, Set<string>>();
    for (const id of groupIds) adj.set(id, new Set());

    for (const edge of ECOSYSTEM_EDGES) {
      expect(groupIds.has(edge.from), `Edge ${edge.id} unknown from "${edge.from}"`).toBe(true);
      expect(groupIds.has(edge.to), `Edge ${edge.id} unknown to "${edge.to}"`).toBe(true);
      adj.get(edge.from)?.add(edge.to);
      adj.get(edge.to)?.add(edge.from);
    }

    const directBrain = adj.get("brain") ?? new Set<string>();
    for (const id of groupIds) {
      if (id === "brain") continue;
      const neighbors = adj.get(id) ?? new Set<string>();
      const oneHop =
        directBrain.has(id) || [...neighbors].some((n) => directBrain.has(n));
      expect(oneHop, `Ecosystem group "${id}" must connect to brain within one hop`).toBe(true);
    }

    for (const step of ECOSYSTEM_WALKTHROUGH) {
      for (const gid of step.focusGroups) {
        expect(groupIds.has(gid), `Walkthrough ${step.id} unknown group "${gid}"`).toBe(true);
      }
    }

    const chambersGroup = ECOSYSTEM_GROUPS.find((g) => g.id === "chambers");
    expect(chambersGroup?.items).toHaveLength(CHAMBERS.length);

    const activationGroup = ECOSYSTEM_GROUPS.find((g) => g.id === "activation");
    expect(activationGroup?.items).toHaveLength(ACTIVATION_EVENTS.length);

    const validTiers = new Set(ACTIVATION_TIERS.map((t) => t.id));
    expect([...validTiers]).toEqual(["national", "regional", "global"]);
    for (const ev of ACTIVATION_EVENTS) {
      expect(validTiers.has(ev.tier), `Event "${ev.name}" must have a valid tier`).toBe(true);
    }
  });
});
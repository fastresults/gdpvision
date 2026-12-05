import { describe, expect, it } from "vitest";
import { CHAMBERS } from "@/lib/chambers";
import {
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
});
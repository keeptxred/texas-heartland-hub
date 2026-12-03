import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { LeafOnlyHub } from "./leaf-only-hub";

const { matchState } = vi.hoisted(() => ({ matchState: { leaf: "" } }));
vi.mock("@tanstack/react-router", async () => {
  const react = await import("react");
  return {
    Outlet: () => react.createElement("h1", null, "Matched child content"),
    useRouterState: ({ select }: { select: (state: unknown) => boolean }) =>
      select({ matches: [{ routeId: matchState.leaf }] }),
  };
});

const cases = [
  ["civic-tools.tsx", "/civic-tools", "/civic-tools/bill-finder", "CivicToolsHub"],
  ["texas-case.tsx", "/texas-case", "/texas-case/$slug", "TexasCaseHub"],
  ["texas-business.tsx", "/texas-business", "/texas-business/$topic", "BusinessPage"],
  ["texas-case.facts.tsx", "/texas-case/facts", "/texas-case/facts/$slug", "TexasCaseFactsHub"],
] as const;

describe("nested hub SSR route ownership", () => {
  for (const [file, routeId, childId, hub] of cases) {
    it(`${routeId} renders its hub only at its own match`, () => {
      const source = readFileSync(new URL(`../routes/${file}`, import.meta.url), "utf8");
      expect(source).toContain(`component: () => <LeafOnlyHub routeId="${routeId}" hub={${hub}} />`);
      const Hub = () => createElement("h1", null, "Hub-only content");
      matchState.leaf = routeId;
      expect(renderToString(createElement(LeafOnlyHub, { routeId, hub: Hub }))).toBe("<h1>Hub-only content</h1>");
      matchState.leaf = childId;
      expect(renderToString(createElement(LeafOnlyHub, { routeId, hub: Hub }))).toBe("<h1>Matched child content</h1>");
    });
  }

  it("also delegates intermediate ancestors on a deeply nested facts page", () => {
    matchState.leaf = "/texas-case/facts/$slug";
    const Hub = () => createElement("h1", null, "Hub-only content");
    expect(renderToString(createElement(LeafOnlyHub, { routeId: "/texas-case", hub: Hub }))).toBe("<h1>Matched child content</h1>");
  });

  it("protects factual descendants from a second parent canonical", () => {
    const source = readFileSync(new URL("./leaf-only-parent-heads.ts", import.meta.url), "utf8");
    expect(source).toContain('import { Route as texasCaseFactsRoute } from "@/routes/texas-case.facts";');
    expect(source).toMatch(/LEAF_ONLY_PARENT_HEAD_ROUTES[\s\S]*texasCaseFactsRoute,/);
  });
});

import { describe, expect, it } from "vitest";
import { preserveCandidateResearchRescue, shouldPersistNewsroomScore } from "./newsroom-score-write-gate";
import { readFileSync } from "node:fs";

const initial = {
  score: 80,
  status: "READY",
  breakdown: {
    texasRelevance: 33.2,
    corroboration: 10,
    viralSignal: 6,
    recency: 4.9,
    selectionRank: 8,
    selectionReasons: ["fresh development +4"],
    selectionScore: 80,
    sourceQuality: 14,
    breakingOverride: false,
  },
};

describe("periodic newsroom score write gate", () => {
  it("does not rewrite every cluster when only relative rank and recency drift", () => {
    const next = { ...initial, score: 79, breakdown: { ...initial.breakdown,
      recency: 4.8, selectionRank: 42, selectionScore: 79,
      selectionReasons: ["fresh development +2"],
    } };
    expect(shouldPersistNewsroomScore(initial, next)).toBe(false);
  });

  it("writes changes to verified inputs and new primary evidence", () => {
    const next = { ...initial, breakdown: { ...initial.breakdown, corroboration: 15 } };
    expect(shouldPersistNewsroomScore(initial, next)).toBe(true);
  });

  it("persists a larger score shift or a change in an urgent/high tier", () => {
    expect(shouldPersistNewsroomScore(initial, { ...initial, score: 76 })).toBe(true);
    expect(shouldPersistNewsroomScore(initial, { ...initial, score: 91 })).toBe(true);
  });

  it("preserves changes to status and breaking/public-safety priority", () => {
    expect(shouldPersistNewsroomScore(initial, { ...initial, status: "ARCHIVED" })).toBe(true);
    expect(shouldPersistNewsroomScore(initial, { ...initial, breakdown: { ...initial.breakdown, breakingOverride: true } })).toBe(true);
  });

  it("preserves the signed retry receipt across ranking refreshes without suppressing genuine ranking changes", () => {
    const receipt = { attempts: 1, reason: "transient_provider", retried_at: "2026-12-22T11:39:12Z", previous_evidence_chars: 7999, verified_evidence_chars: 7999 };
    const previous = { ...initial.breakdown, research_rescue: receipt };
    const fresh = { ...initial.breakdown, recency: 4.8, selectionRank: 42 };
    const unchanged = preserveCandidateResearchRescue(previous, fresh);
    expect(shouldPersistNewsroomScore({ ...initial, breakdown: previous }, { ...initial, breakdown: unchanged })).toBe(false);
    const changed = preserveCandidateResearchRescue(previous, { ...fresh, corroboration: 15 });
    expect(changed.research_rescue).toEqual(receipt);
    expect(changed.corroboration).toBe(15);
    expect(shouldPersistNewsroomScore({ ...initial, breakdown: previous }, { ...initial, breakdown: changed })).toBe(true);
    expect(preserveCandidateResearchRescue(previous, { research_rescue: { attempts: 0 }, ...fresh }).research_rescue).toEqual(receipt);
    expect(preserveCandidateResearchRescue(null, { research_rescue: { attempts: 0 }, ...fresh })).toEqual(fresh);
    expect(preserveCandidateResearchRescue({ research_rescue: null }, fresh).research_rescue).toBeNull();
    expect(readFileSync("src/routes/api/public/hooks/score-newsroom-stories.ts", "utf8")).toContain("score_breakdown: preserveCandidateResearchRescue(prior?.score_breakdown, {");
  });

  it("always persists first-time entries", () => {
    expect(shouldPersistNewsroomScore(null, initial)).toBe(true);
  });
});

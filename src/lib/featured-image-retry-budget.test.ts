import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("./featured-image.functions.ts", import.meta.url), "utf8");

describe("featured image retry budget", () => {
  it("allows the initial image plus three validator-steered corrected compositions", () => {
    expect(source).toContain("attempt <= 3");
    expect(source).toContain("!verdict.matches && !verdict.unavailable && attempt <= 3");
    expect(source).toContain("Cloudflare image validation unavailable:");
    expect(source).not.toContain("attempt <= 4");
  });

  it("uses prior and current rejection reasons as negative constraints on the sanitized generation subject without contaminating positive prompts", () => {
    expect(source).toContain("buildNegativeImagePrompt(generationSubject, previousFailure)");
    expect(source).toContain("buildNegativeImagePrompt(generationSubject, verdict.reason)");
    expect(source).not.toContain("buildNegativeImagePrompt(subject, previousFailure)");
    expect(source).not.toContain("buildNegativeImagePrompt(subject, verdict.reason)");
    expect(source).toContain("Discard the prior composition entirely");
    expect(source).toContain("Discard the prior composition completely");
    expect(source).not.toContain("A prior production attempt was rejected by the strict validator: ${previousFailure}");
    expect(source).not.toContain("Validator rejection ${attempt}: ${verdict.reason}");
  });

  it("validates every generated image against the original article subject before storage", () => {
    expect(source).toContain("let verdict = await validateImageMatchesArticle(bytes, subject)");
    expect(source).toContain("verdict = await validateImageMatchesArticle(bytes, subject)");
    expect(source).not.toContain("validateImageMatchesArticle(bytes, generationSubject)");
    expect(source).toContain("if (!verdict.matches) throw new Error");
  });
});


describe("paid image generation access boundary", () => {
  it("retains only the credential-guarded image-generation server function", () => {
    expect(source).not.toContain("export const generateFeaturedImageForSlug =");
    expect(source).toContain("export async function generateFeaturedImageForSlugDirect");
    const admin = source.slice(source.indexOf("export const regenerateFeaturedImage ="), source.indexOf("export async function backfillBatch"));
    expect(admin).toContain("const expected = process.env.ADMIN_PASSCODE;");
    expect(admin).toContain('if (!expected || data.token !== expected) return { ok: false as const, error: "Unauthorized" };');
    expect(admin.indexOf("if (!expected || data.token !== expected)")).toBeLessThan(admin.indexOf("await serviceClient()"));
    expect(admin.indexOf("if (!expected || data.token !== expected)")).toBeLessThan(admin.indexOf("return generateAndStore"));
  });
});

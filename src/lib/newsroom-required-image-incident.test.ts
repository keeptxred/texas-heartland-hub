import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newsroomAbstractPolicyVisualSubject } from "./featured-image.functions";
import { hasHeroVisualReadinessProvenance } from "./article-hero-readiness";
import { buildImagePrompt, buildNegativeImagePrompt, type SubjectExtract } from "./featured-image-core";
import { buildFlux2ImagePrompt, buildFluxImagePrompt } from "./featured-image-cloudflare";

const base: SubjectExtract = {
  title: "Newsroom title",
  domain: "legal",
  firstParagraph: "A government filing was reported.",
  entities: [],
  locations: [],
  concreteSubject: "Generic court scene",
};

const cases: Array<[string, string, string]> = [
  ["2026-10-15-texas-appeals-order-requiring-prison-air-conditioning", "air-conditioning", "inmates"],
  ["2026-09-29-austin-man-shot-by-ice-agent-charged-with-assault-resisting-arrest", "metal detector", "actual court"],
  ["2026-10-14-san-antonio-files-federal-suit-over-ice-facility-environmental-review", "warehouse", "ICE operation"],
  ["2026-10-14-texas-sued-for-failing-to-process-over-500-000-voter-registrations", "voter-registration", "ballots"],
  ["2026-10-14-texas-penalties-for-data-center-violations-are-light-despite-tough-talk-from-abb", "cooling-water", "server-rack room"],
];

describe("newsroom exact image recovery for October failed visual topics", () => {
  for (const [slug, essential, mustNotInvent] of cases) {
    it(`requires actual story-specific physical subject for ${slug}`, () => {
      const image = newsroomAbstractPolicyVisualSubject({ slug, title: "Reported Texas action" }, base);
      expect(image).not.toBe(base);
      expect(image.title).toBe("Reported Texas action");
      expect(image.imageGroundingMode).toBe("verified_symbolic");
      expect(image.concreteSubject).toContain(essential);
      expect(image.concreteSubject).toContain(mustNotInvent);
      expect(image.evidenceGuidance).toContain("No fabricated");
    });
  }
  it("illustrates the legislative committee stage instead of a generic Capitol for dated reserve articles", () => {
    const image = newsroomAbstractPolicyVisualSubject(
      { slug: "2026-10-19-how-a-texas-bill-becomes-law", title: "How a Texas Bill Becomes Law—and Where to Track It" },
      base,
    );
    expect(image).not.toBe(base);
    expect(image.domain).toBe("politics");
    expect(image.concreteSubject).toContain("bill hearing");
    expect(image.concreteSubject).toContain("document tray");
    expect(image.concreteSubject).toContain("NOT a generic Texas Capitol exterior");
    expect(image.concreteSubject).toContain("No readable signs");
    expect(image.imageGroundingMode).toBe("verified_symbolic");
    expect(image.evidenceGuidance).toContain("No fabricated");
  });
  it("makes Texas agency rulemaking visible with actual notice and comment materials, not a government facade", () => {
    const image = newsroomAbstractPolicyVisualSubject(
      { slug: "2026-10-20-how-texas-state-agencies-make-rules", title: "How Texas State Agencies Make Rules—and How the Public Can Follow Them" },
      base,
    );
    expect(image).not.toBe(base);
    expect(image.domain).toBe("general");
    expect(image.imageGroundingMode).toBe("verified_symbolic");
    expect(image.concreteSubject).toContain("proposed-rule notice");
    expect(image.concreteSubject).toContain("public-comment submission form");
    expect(image.concreteSubject).toContain("gooseneck microphones");
    expect(image.concreteSubject).toContain("EMPTY visitor chairs");
    expect(image.concreteSubject).toContain("no generic office desk");
    expect(image.concreteSubject).toContain("NO building exterior");
    expect(image.concreteSubject).toContain("completely unreadable");
    expect(image.evidenceGuidance).toContain("No fabricated");
  });
  it("forces the rulemaking reserve through the literal generation-only recovery path", () => {
    const source = readFileSync("src/lib/featured-image.functions.ts", "utf8");
    expect(source).toContain('row.slug.endsWith("-how-texas-state-agencies-make-rules")');
    expect(source).toContain("Texas rulemaking records-and-comment workspace");
    expect(source).toContain("Mandatory composition:");
    expect(source).toContain("Do not substitute a laptop, generic office desk");
    expect(source).toContain("const usesGenerationOnlyPrompt = generationSubject !== subject");
    expect(source).toContain("buildGenerationOnlyImagePrompt(generationSubject");
  });

  it("keeps the three December image-rejection topics physically specific through the actual Flux prompt", () => {
    for (const [slug, title, objects, caveat] of [
      ["2026-12-16-tsmc-selects-brazos-county-for-22-6-billion-semiconductor-campus", "TSMC selects Brazos County for $22.6 billion semiconductor campus", ["silicon wafer", "wafer-inspection stage", "wafer carriers"], "NOT the actual planned Brazos County campus"],
      ["2026-12-15-texas-secures-1-billion-settlement-with-meta-over-child-safety-reforms", "Texas secures $1 billion settlement with Meta over child safety reforms", ["smartphone", "time-control", "alarm clock"], "NOT an actual Meta app interface"],
      ["2026-12-11-texas-senate-bill-503-proposes-new-requirements-for-medical-board-complaints", "Texas Senate Bill 503 proposes new requirements for medical board complaints", ["blank complaint form", "blank affidavit sheet", "redaction bar"], "NOT an actual Texas Medical Board filing"],
    ] as const) {
      const subject = newsroomAbstractPolicyVisualSubject({ slug, title }, base);
      expect(subject.title).toBe(title);
      expect(subject.domain).toBe("general");
      expect(subject.imageGroundingMode).toBe("verified_symbolic");
      for (const correction of [
        "Discard the prior composition entirely and start from a new physical-camera viewpoint centered on the concrete real-world subject.",
        "Retry 3. Discard the prior composition completely. Create a new physical-camera news photograph from a different camera position, with the concrete physical subject filling the frame in a believable real-world setting.",
      ]) {
        const prompt = buildImagePrompt(subject, correction);
        for (const modelPrompt of [buildFlux2ImagePrompt(prompt), buildFluxImagePrompt(prompt, buildNegativeImagePrompt(subject))]) {
          for (const marker of [...objects, caveat, "No fabricated"]) expect(modelPrompt).toContain(marker);
          expect(modelPrompt).not.toContain("PRIMARY SUBJECT: a believable real Texas courthouse");
        }
      }
      expect(newsroomAbstractPolicyVisualSubject({ slug: slug + "-other", title }, base)).toBe(base);
    }
    const publisher = readFileSync("src/lib/featured-image.functions.ts", "utf8");
    expect(publisher).toContain("validateImageMatchesArticle(bytes, subject)");
    expect(publisher).toContain("if (!verdict.matches) throw new Error");
  });

  it("does not alter unrelated newsroom image criteria", () => {
    expect(newsroomAbstractPolicyVisualSubject({ slug: "2026-10-01-unrelated", title: "Other story" }, base)).toBe(base);
  });
  it("does not treat an unvalidated archival image as approved solely by its URL", () => {
    const url = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Henry_Cuellar,_official_portrait.jpg";
    const slug = "2026-10-14-house-republicans-pull-3-million-reserved-for-ads-against-henry-cuellar";
    expect(hasHeroVisualReadinessProvenance("authoritative-image-exempt: public-domain archive portrait", url, slug)).toBe(false);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision-v4 ok: verified named subject in image", url, slug)).toBe(true);
    expect(hasHeroVisualReadinessProvenance("authoritative-image-exempt: photo", "https://example.com/other.jpg", slug)).toBe(false);
  });
});


// All three exact candidates returned HTTP 422 after same-domain but unrelated visuals.
// Test the actual subject and final FLUX2 prompt without calling a generation endpoint.
describe("December legislative image recovery uses verified physical policy targets", () => {
  const decemberCases = [
    {
      "slug": "2026-12-29-texas-bill-introduced-to-require-immigration-status-verification-for-healthcare-",
      "title": "Texas bill introduced to require immigration status verification for healthcare",
      "required": [
        "clinic intake counter",
        "document scanner",
        "sample identity card",
        "medical intake checklist",
        "Proposed HB 1629 policy only",
        "NOT a photograph of enacted practice"
      ]
    },
    {
      "slug": "2026-12-25-texas-attorney-general-secures-settlement-with-ecolab-over-producemaxx-pesticide",
      "title": "Texas attorney general secures settlement with Ecolab over ProduceMaxx pesticide",
      "required": [
        "inactive overhead misting nozzles",
        "dry supply tubing",
        "fresh vegetables",
        "corrective-guidance papers",
        "No active spraying",
        "not a generic produce aisle"
      ]
    },
    {
      "slug": "2026-12-23-hb-1589-introduced-to-redefine-primary-elections-and-update-voter-registration-f",
      "title": "HB 1589 introduced to redefine primary elections and update voter registration",
      "required": [
        "blank sample ballot layout",
        "voter-registration form",
        "blank party-affiliation field",
        "Proposed HB 1589 nonpartisan primary",
        "No real candidate names",
        "proposed procedure is in effect"
      ]
    },
    {
      "slug": "2026-12-23-proposed-texas-legislation-would-require-bleeding-control-stations-in-public-sch",
      "title": "Proposed Texas legislation would require bleeding control stations in public schools",
      "required": [
        "bleeding-control supply station",
        "compression bandages",
        "tourniquets",
        "emergency alerting device",
        "training table",
        "not proof"
      ]
    },
    {
      "slug": "2026-12-20-texas-senate-joint-resolution-proposes-new-texas-strong-defense-fund-for-oil-and",
      "title": "Texas Senate Joint Resolution proposes new 'Texas STRONG' defense fund for oil and gas regions",
      "required": [
        "budget binder",
        "revenue-allocation worksheets",
        "grant-planning folders",
        "oilfield service equipment",
        "severance-tax revenue",
        "NOT a photograph"
      ]
    },
    {
      "slug": "2026-12-19-hb-1558-proposed-legislation-would-establish-online-voter-registration-in-texas",
      "title": "HB 1558: Proposed legislation would establish online voter registration in Texas",
      "required": [
        "generic blank application layout",
        "consent checkbox",
        "electronic signature pad",
        "sample ID card",
        "voter-registration form",
        "NOT an actual state website"
      ]
    }
  ] as const;
  for (const { slug, title, required } of decemberCases) {
    it(`keeps the exact physical policy subject in the model and vision inputs for ${slug}`, () => {
      const subject = newsroomAbstractPolicyVisualSubject({ slug, title }, base);
      expect(subject).not.toBe(base);
      expect(subject.title).toBe(title);
      expect(subject.firstParagraph).toBe("");
      expect(subject.imageGroundingMode).toBe("verified_symbolic");
      expect(subject.evidenceGuidance).toContain("No fabricated");
      for (const guidance of [
        "Discard the prior composition entirely and start from a new physical-camera viewpoint centered on the concrete real-world subject.",
        "Retry 3. Discard the prior composition completely. Create a new physical-camera news photograph from a different camera position, with the concrete physical subject filling the frame in a believable real-world setting.",
      ]) {
        const prompt = buildImagePrompt(subject, guidance);
        const modelPrompt = buildFlux2ImagePrompt(prompt);
        const standardModelPrompt = buildFluxImagePrompt(prompt, buildNegativeImagePrompt(subject));
        for (const phrase of required) {
          expect(subject.concreteSubject).toContain(phrase);
          expect(modelPrompt).toContain(phrase);
        }
        for (const phrase of required) expect(standardModelPrompt).toContain(phrase);
        expect(modelPrompt).not.toContain("PRIMARY SUBJECT: the real-world Texas location and traffic aftermath");
      }
      expect(newsroomAbstractPolicyVisualSubject({ slug: slug + "-unrelated", title }, base)).toBe(base);
    });
  }
});

describe("image is required before a newsroom article can become public", () => {
  it("holds legacy exact-feed and overdue publication before inserting image-free news", () => {
    const legacy = readFileSync("src/lib/ingest-feeds-legacy.ts", "utf8");
    const pre = legacy.lastIndexOf("await prepareFeaturedImageForUnpublishedNewsroomArticle({");
    const inserted = legacy.lastIndexOf(".upsert([readyArticleRow],");
    expect(pre).toBeGreaterThan(0);
    expect(inserted).toBeGreaterThan(pre);
    expect(legacy).toContain("newsroom_image_publication_hold:");
    expect(legacy).not.toContain("Fire-and-forget image generation");

    const overdue = readFileSync("src/routes/api/public/hooks/publish-overdue-gap.ts", "utf8");
    expect(overdue).toContain('result.error?.startsWith("newsroom_image_publication_hold:")');
    expect(overdue).toContain('stopping after rejected image');
  });
  it("holds emergency reserve publication unless its hero is already vision-approved", () => {
    const source = readFileSync("src/routes/api/public/hooks/publishing-safety-net.ts", "utf8");
    const prepare = source.indexOf("await prepareFeaturedImageForUnpublishedNewsroomArticle({");
    const insert = source.indexOf(".insert({", prepare);
    expect(prepare).toBeGreaterThan(0);
    expect(insert).toBeGreaterThan(prepare);
    expect(source).toContain('reserve_newsroom_image_publication_hold:');
    expect(source).toContain('image_generation_status: "ready"');
  });
  it("attempts image verification but still publishes an editorially validated website article", () => {
    const source = readFileSync("src/routes/api/public/hooks/generate-newsroom.ts", "utf8");
    const prepareIndex = source.indexOf("await prepareFeaturedImageForUnpublishedNewsroomArticle({");
    const insertIndex = source.indexOf(".upsert(readyRow, { onConflict: \"slug\" })");
    expect(prepareIndex).toBeGreaterThan(0);
    expect(insertIndex).toBeGreaterThan(prepareIndex);
    expect(source).toContain("const imageReady = Boolean(preparedImage.ok");
    expect(source).toContain("newsroom_text_first_verified");
    expect(source).toContain('image_generation_status: "failed"');
    expect(source).toContain('image_generation_status: "ready"');
    expect(source).toContain("webOnly: !imageReady");
  });
  it("runs image storage/vision without needing a published daily_articles row", () => {
    const source = readFileSync("src/lib/featured-image.functions.ts", "utf8");
    expect(source).toContain("beforePublish?: boolean");
    expect(source).toContain("if (!opts.beforePublish)");
    expect(source).toContain("return generateAndStore(row, { beforePublish: true })");
    expect(source).toContain("if (!verdict.matches) throw new Error");
  });
  it("finalizes source-backed web-only stories without claiming their image is approved", () => {
    const source = readFileSync("src/routes/api/public/hooks/finalize-newsroom-article.ts", "utf8");
    expect(source).toContain("webOnly: !image.ok");
    expect(source).toContain("imageReady: image.ok");
    expect(source).toContain("status: 200");
    expect(source).toContain("retainNewsroomEditorialFlags");
  });
});

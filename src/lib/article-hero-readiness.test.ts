import { describe, expect, it } from "vitest";
import {
  buildExhaustedHeroRecoveryNote,
  buildHeroReadinessSubject,
  governedExactEntityGraphicUrl,
  governedExactEntityGraphicAlt,
  hasHeroVisualReadinessProvenance,
  isAuthoritativeOfficialGraphic,
  isGovernedExactEntityGraphic,
  isHeroReadinessQuarantined,
  resolveAuditableHeroUrl,
} from "./article-hero-readiness";

describe("article hero visual readiness", () => {
  it("does not treat editorial remediation metadata as visual validation", () => {
    expect(hasHeroVisualReadinessProvenance(
      "Primary-subject remediation: replaced a CERN image with Henson Data Center Dallas.jpg",
    )).toBe(false);
  });

  it("accepts actual visual-validation provenance across stored-photo policy versions", () => {
    expect(hasHeroVisualReadinessProvenance("cloudflare-vision ok: direct story match")).toBe(true);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision ok: direct story match")).toBe(true);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision-v2 ok: representative archive photo passed")).toBe(true);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision-v3 ok: entity-aware archive photo passed")).toBe(true);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision-v4 ok: source-grounded archive photo passed")).toBe(true);
    expect(hasHeroVisualReadinessProvenance("stored-cloudflare-vision-v19 ok: future version passed")).toBe(true);
    expect(hasHeroVisualReadinessProvenance(
      "authoritative-image-exempt: official NHC forecast graphic",
      "https://www.nhc.noaa.gov/storm_graphics/AT05/AL052026_3day_cone.png",
    )).toBe(true);
    expect(hasHeroVisualReadinessProvenance(
      "authoritative-image-exempt: Wikimedia Commons metadata manually verified",
      "https://commons.wikimedia.org/wiki/Special:Redirect/file/TexasStateCapitolBuilding.jpg",
    )).toBe(false);
    expect(hasHeroVisualReadinessProvenance(
      "authoritative-image-exempt: official NHC forecast graphic",
    )).toBe(false);
    expect(hasHeroVisualReadinessProvenance("verified-shared-hero: reused validated infrastructure hero")).toBe(false);
    expect(hasHeroVisualReadinessProvenance("verified-shared-hero: cloudflare-vision ok: reused validated infrastructure hero")).toBe(true);
  });

  it("rechecks old v4 rejects once under v5 and quarantines v5 rejects", () => {
    for (const note of [
      "stored-cloudflare-vision rejected: exact-action rule rejected the archive photo",
      "stored-cloudflare-vision-v2 rejected: data-center override rejected the central entity",
      "stored-cloudflare-vision-v3 rejected: source identity was not available",
      "stored-cloudflare-vision-v4 rejected: incorrect literal event requirement",
    ]) {
      expect(isHeroReadinessQuarantined({
        slug: "test-story",
        image_candidate_url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/example.jpg",
        image_generation_status: "failed",
        image_validation_note: note,
        quality_flags: ["image_requires_visual_validation"],
      })).toBe(false);
    }

    expect(isHeroReadinessQuarantined({
      slug: "test-story",
      image_candidate_url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/example.jpg",
      image_generation_status: "failed",
      image_validation_note: "stored-cloudflare-vision-v5 rejected: source-grounded rule still failed",
      quality_flags: ["image_requires_visual_validation"],
    })).toBe(true);

    expect(isHeroReadinessQuarantined({
      slug: "test-story",
      image_candidate_url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/example.jpg",
      image_generation_status: "ready",
      image_validation_note: "Primary-subject remediation: awaiting first governed audit",
      quality_flags: [],
    })).toBe(false);
  });

  it("requeues a previously rejected candidate when it is now the governed exact-entity graphic", () => {
    const lupeSlug = "2026-09-17-more-young-people-are-getting-involved-with-south-texas-civil-rights-group-amid-";
    const lupeUrl = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Lupe_logo_jpeg.jpg";
    const txseSlug = "2026-09-10-texas-stock-exchange-first-primary-listings";

    expect(isHeroReadinessQuarantined({
      slug: lupeSlug,
      image_candidate_url: lupeUrl,
      image_generation_status: "failed",
      image_validation_note: "stored-cloudflare-vision-v5 rejected: older policy treated the identity graphic as too generic",
      quality_flags: ["image_requires_visual_validation"],
    })).toBe(false);

    expect(isHeroReadinessQuarantined({
      slug: txseSlug,
      image_candidate_url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Trading_Floor_in_the_Chicago_Board_of_Trade_Building.png",
      image_generation_status: "failed",
      image_validation_note: "stored-cloudflare-vision-v5 rejected: stale pre-allowlist candidate",
      quality_flags: ["image_requires_visual_validation"],
    })).toBe(false);

    expect(isHeroReadinessQuarantined({
      slug: "unrelated-story",
      image_candidate_url: lupeUrl,
      image_generation_status: "failed",
      image_validation_note: "stored-cloudflare-vision-v5 rejected: ordinary failed candidate",
      quality_flags: ["image_requires_visual_validation"],
    })).toBe(true);
  });

  it("keeps an exhausted one-shot generated repair quarantined", () => {
    const note = buildExhaustedHeroRecoveryNote(
      "v5",
      "stored candidate omitted the defining named subject",
      "Generated image failed Cloudflare story-match validation",
    );

    expect(note).toContain("stored-cloudflare-vision-v5 rejected:");
    expect(note).toContain("generated recovery failed:");
    expect(isHeroReadinessQuarantined({
      slug: "test-story",
      image_candidate_url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/example.jpg",
      image_generation_status: "failed",
      image_validation_note: note,
      quality_flags: ["image_requires_visual_validation"],
    })).toBe(true);
  });

  it("allows exact-entity graphics only for the matching governed article and URL", () => {
    const lupeSlug = "2026-09-17-more-young-people-are-getting-involved-with-south-texas-civil-rights-group-amid-";
    const lupeUrl = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Lupe_logo_jpeg.jpg";
    const txseSlug = "2026-09-10-texas-stock-exchange-first-primary-listings";
    const txseUrl = "/images/news/editorial/txse-identity.png";

    expect(governedExactEntityGraphicUrl(lupeSlug)).toBe(lupeUrl);
    expect(governedExactEntityGraphicUrl(txseSlug)).toBe(txseUrl);
    expect(governedExactEntityGraphicUrl("unrelated-story")).toBeNull();
    expect(isGovernedExactEntityGraphic(lupeSlug, lupeUrl)).toBe(true);
    expect(isGovernedExactEntityGraphic(txseSlug, txseUrl)).toBe(true);
    expect(isGovernedExactEntityGraphic("unrelated-story", lupeUrl)).toBe(false);
    expect(isGovernedExactEntityGraphic(lupeSlug, txseUrl)).toBe(false);

    expect(hasHeroVisualReadinessProvenance(
      "exact-entity-graphic-v1 ok: governed identity graphic",
      lupeUrl,
      lupeSlug,
    )).toBe(true);
    expect(hasHeroVisualReadinessProvenance(
      "exact-entity-graphic-v1 ok: governed identity graphic",
      lupeUrl,
      "unrelated-story",
    )).toBe(false);
  });

  it("keeps original historical information graphics scoped to their exact reconstructed URLs", () => {
    const cases = [
      ["live-2026-06-27-texas-education-board-integrates-biblical-concepts-into-state-curricul-nqcloa", "/images/news/editorial/subject-identity/sboe-literary-works-timeline-factual.png"],
      ["live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7", "/images/news/editorial/subject-identity/texas-classroom-commission-factual.png"],
      ["live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti", "/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png"],
    ] as const;
    for (const [slug, url] of cases) {
      expect(governedExactEntityGraphicUrl(slug)).toBe(url);
      expect(isGovernedExactEntityGraphic(slug, url)).toBe(true);
      expect(isGovernedExactEntityGraphic("unrelated-story", url)).toBe(false);
      expect(isGovernedExactEntityGraphic(slug, url + "?different=1")).toBe(false);
      expect(governedExactEntityGraphicAlt(slug, url)).toContain("not an event photograph");
      expect(governedExactEntityGraphicAlt("unrelated-story", url)).toBeNull();
      expect(hasHeroVisualReadinessProvenance("exact-entity-graphic-v1 ok: governed identity graphic", url, slug)).toBe(true);
    }
    expect(isGovernedExactEntityGraphic(cases[0][0], cases[1][1])).toBe(false);
    expect(isGovernedExactEntityGraphic(cases[1][0], cases[0][1])).toBe(false);
    expect(governedExactEntityGraphicAlt(cases[1][0], cases[0][1])).toBeNull();
    expect(governedExactEntityGraphicAlt("live-2026-06-27-texas-education-board-integrates-biblical-concepts-into-state-curricul-nqcloa", "/images/news/editorial/subject-identity/sboe-literary-works-timeline-factual.png")).toBe("Original Keep TX Red factual graphic, not an event photograph: Texas SBOE June 26, 2026 required literary works classroom implementation, K–grade 5 in 2030–31, grade 6 in 2031–32, grades 7–8 in 2032–33, high school in 2033–34.");
    expect(hasHeroVisualReadinessProvenance("hero-readiness hold", "/images/news/editorial/subject-identity/sboe-literary-works-timeline-factual.png", "live-2026-06-27-texas-education-board-integrates-biblical-concepts-into-state-curricul-nqcloa")).toBe(false);
    expect(isGovernedExactEntityGraphic("live-2026-06-27-texas-education-board-integrates-biblical-concepts-into-state-curricul-nqcloa", cases[2][1])).toBe(false);
  });

  it("exempts only tightly scoped authoritative NOAA graphics", () => {
    expect(isAuthoritativeOfficialGraphic("https://www.nhc.noaa.gov/storm_graphics/AT05/AL052026_3day_cone.png")).toBe(true);
    expect(isAuthoritativeOfficialGraphic("https://www.aoml.noaa.gov/wp-content/uploads/2026/06/2026-Atlantic-Hurricane-Outlook-PIE-CHART-ENGLISH-1024x576.jpg")).toBe(true);
    expect(isAuthoritativeOfficialGraphic("https://commons.wikimedia.org/wiki/Special:Redirect/file/Henson_Data_Center_Dallas.jpg")).toBe(false);
  });

  it("keeps the actual headline while applying the data-center visual-readiness rule", () => {
    const subject = buildHeroReadinessSubject({
      slug: "2026-08-27-gov-abbott-orders-pause-on-data-center-approvals",
      title: "Gov. Abbott orders pause on data center approvals",
      category: "Politics",
      dek: "Texas pauses approvals while regulators review energy and water use.",
      affected_regions: ["Texas"],
      body_json: { intro: ["The pause applies to large data-center projects seeking grid connections."] },
    });

    expect(subject.title).toBe("Gov. Abbott orders pause on data center approvals");
    expect(subject.domain).toBe("politics");
    expect(subject.concreteSubject).toContain("central named person");
    expect(subject.concreteSubject).toContain("industrial cooling equipment");
    expect(subject.concreteSubject).toContain("plain brick");
    expect(subject.concreteSubject).toContain("does not qualify merely because");
  });

  it("does not erase a central named person just because the story mentions a data center", () => {
    const subject = buildHeroReadinessSubject({
      slug: "2026-08-07-charley-crockett-data-center-social-media-dispute",
      title: "Charley Crockett’s Texas Data-Center Post Sets Off a Social-Media Dispute",
      category: "Texas News",
      dek: "The singer's post triggered a debate over data centers.",
      affected_regions: ["Texas"],
      body_json: { intro: ["Charley Crockett became the central figure in the dispute after publishing the post."] },
    });

    expect(subject.title).toContain("Charley Crockett");
    expect(subject.concreteSubject).toContain("central named person");
    expect(subject.concreteSubject).toContain("data-center story");
  });

  it("uses explicit sports taxonomy over noisy text-domain inference", () => {
    const subject = buildHeroReadinessSubject({
      slug: "2026-09-06-texas-a-m-dominates-missouri-state-in-season-opener",
      title: "Texas A&M Dominates Missouri State in Season Opener",
      category: "Sports",
      dek: "Texas A&M opened the season with a football win.",
      body_json: { intro: ["The Aggies controlled the football game from the opening quarter."] },
    });
    expect(subject.domain).toBe("sports");
  });

  it("allows source metadata to establish identity only when the correct visible visual type is present", () => {
    const subject = buildHeroReadinessSubject({
      slug: "2026-09-10-example",
      title: "Texas agency opens new Austin office",
      dek: "The agency opened a new public-facing office in Austin.",
      affected_regions: ["Austin"],
      body_json: { intro: ["The office will handle public services and records requests."] },
    });
    expect(subject.concreteSubject).toContain("must be visible in the pixels");
    expect(subject.concreteSubject).toContain("Source-fetched identity metadata");
    expect(subject.concreteSubject).toContain("cannot transform the wrong visual type");
  });

  it("limits automated stored-hero fetching to the site and governed reusable-image hosts", () => {
    const requestUrl = "https://keeptxred-site.freddy-coppola.workers.dev/api/public/hooks/article-hero-readiness-audit";
    expect(resolveAuditableHeroUrl("/api/public/article-image/example.jpg", requestUrl)?.hostname).toContain("workers.dev");
    expect(resolveAuditableHeroUrl("https://commons.wikimedia.org/wiki/Special:Redirect/file/example.jpg", requestUrl)?.hostname).toBe("commons.wikimedia.org");
    expect(resolveAuditableHeroUrl("https://upload.wikimedia.org/wikipedia/commons/a/ab/example.jpg", requestUrl)?.hostname).toBe("upload.wikimedia.org");
    expect(resolveAuditableHeroUrl("https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/example.jpg/1600px-example.jpg", requestUrl)?.hostname).toBe("thumb.wikimedia.org");
    expect(resolveAuditableHeroUrl("https://meta.wikimedia.org/wiki/example", requestUrl)).toBeNull();
    expect(resolveAuditableHeroUrl("https://evil.thumb.wikimedia.org.example.com/example.jpg", requestUrl)).toBeNull();
    expect(resolveAuditableHeroUrl("https://example.com/hotlinked.jpg", requestUrl)).toBeNull();
    expect(resolveAuditableHeroUrl("http://commons.wikimedia.org/example.jpg", requestUrl)).toBeNull();
  });
});


describe("final governed editorial identity backlog", () => {
  const cases = [
    ["2026-09-18-top-texas-republicans-knew-bo-french-s-history-of-racist-comments-they-supported", "/images/news/editorial/subject-identity/bo-french-endorsement-controversy.png"],
    ["2026-09-14-paxton-talarico-affordability-plans-compared", "/images/news/editorial/subject-identity/paxton-talarico-affordability.png"],
    ["2026-08-09-daniella-guzman-kprc-return", "/images/news/editorial/subject-identity/daniella-guzman-kprc.png"],
    ["2026-08-08-daniella-guzman-kprc-return-ticket-review", "/images/news/editorial/subject-identity/daniella-guzman-kprc.png"],
    ["2026-08-09-sarah-acosta-ksat-farewell", "/images/news/editorial/subject-identity/sarah-acosta-ksat.png"],
    ["2026-08-08-texas-reserve-officer-mexico-homicides", "/images/news/editorial/subject-identity/chad-eberle-mexico-arrest.png"],
    ["2026-08-08-tamu-texarkana-athletics-complex", "/images/news/editorial/subject-identity/tamu-texarkana-athletics.png"],
    ["2026-08-08-the-hop-webster-closes-preslees", "/images/news/editorial/subject-identity/the-hop-preslees-webster.png"],
  ] as const;

  it.each(cases)("accepts only the exact governed slug/url pair for %s", (slug, url) => {
    expect(governedExactEntityGraphicUrl(slug)).toBe(url);
    expect(isGovernedExactEntityGraphic(slug, url)).toBe(true);
    expect(hasHeroVisualReadinessProvenance(
      "exact-entity-graphic-v1 ok: governed editorial identity graphic",
      url,
      slug,
    )).toBe(true);
    expect(isGovernedExactEntityGraphic("unrelated-story", url)).toBe(false);
  });
});

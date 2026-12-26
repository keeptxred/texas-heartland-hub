import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { csvRow, loadLedger, selectBatch, assess, reconcileSuppressedRedirectTargets, SUPPRESSED_REDIRECT_TARGETS } from "./certify-news-archive-batch.mjs";

const base = {
  url: "https://keeptxred.com/news/example",
  disposition: "C",
  expected_indexability: "noindex",
  decision_state: "PROVISIONAL_TRIAGE",
  redirect_to: "",
};
const html = (robots = "noindex,follow", canonical = base.url, schema = false) =>
  '<html><head><meta name="robots" content="' + robots +
  '"><link rel="canonical" href="' + canonical + '">' +
  (schema ? '<script type="application/ld+json">{"@type":"NewsArticle"}</script>' : "") +
  "</head><body>Public archive</body></html>";

describe("KTR Phase 2A archive verification", () => {
  it("parses quoted CSV with comma punctuation, enforces canonical dedupe and batches at 25 max default", () => {
    expect(csvRow('"one","with ""quoted"" value","third"')).toEqual(["one", 'with "quoted" value', "third"]);
    const keys = "url,disposition,expected_indexability,decision_state";
    const row = (n) => '"https://keeptxred.com/news/story-' + n + '","C","noindex","PROVISIONAL_TRIAGE"';
    const ledger = loadLedger(keys + "\n" + Array.from({ length: 51 }, (_, i) => row(i)).join("\n") + "\n");
    expect(ledger).toHaveLength(51);
    expect(selectBatch(ledger, 0).rows).toHaveLength(25);
    expect(selectBatch(ledger, 1).rows).toHaveLength(25);
    expect(selectBatch(ledger, 2).rows).toHaveLength(1);
    expect(() => selectBatch(ledger, 3)).toThrow();
    expect(() => selectBatch(ledger, 0, 400)).toThrow();
    expect(() => loadLedger(keys + "\n" + row(0) + "\n" + row(0))).toThrow(/Duplicate/);
    expect(() => loadLedger(keys + '\n"https://evil.example/news/abc","C","noindex","PROVISIONAL_TRIAGE"')).toThrow(/Non-canonical/);
  });

  it("certifies public nonindex article only when robots, schema and sitemap all agree", () => {
    const ok = assess(base, { status: 200, html: html() }, ["<urlset></urlset>"]);
    expect(ok.passedHttpPolicy).toBe(true);
    expect(ok.hasNewsArticleSchema).toBe(false);
    const missing = assess(base, { status: 200, html: html("index,follow") }, []);
    expect(missing.errors).toContain("missing-noindex");
    const schema = assess(base, { status: 200, html: html("noindex", base.url, true) }, []);
    expect(schema.errors).toContain("noindex-NewsArticle-schema");
    const sitemap = assess(base, { status: 200, html: html() }, ['<urlset><loc>' + base.url + "</loc></urlset>"]);
    expect(sitemap.errors).toContain("suppressed-URL-advertised-in-sitemap");
  });

  it("protects indexable authority pages and exact self canonicals", () => {
    const indexable = { ...base, disposition: "A", expected_indexability: "potential-indexable" };
    expect(assess(indexable, { status: 200, html: html("index,follow") }).passedHttpPolicy).toBe(true);
    expect(assess(indexable, { status: 200, html: html() }).errors).toContain("unexpected-noindex");
    expect(assess(indexable, { status: 200, html: html("index,follow", "https://keeptxred.com/news/elsewhere") }).errors).toContain("canonical-mismatch");
  });

  it("keeps existing TexasDefined lifestyle ownership handoffs out of the KTR indexable archive", () => {
    const ledger = loadLedger(readFileSync("docs/recovery/ktr-news-phase2a-disposition-ledger.csv", "utf8"));
    const lookup = new Map(ledger.map(row => [new URL(row.url).pathname, row]));
    const source = readFileSync("src/lib/migrated-practical-guide-canonical.ts", "utf8");
    const migrated = [...source.matchAll(/"(\/news\/[^"]+)":\s*"(https:\/\/texasdefined\.com\/[^"]+)"/g)];
    expect(migrated.length).toBeGreaterThanOrEqual(16);
    // A category-D archive URL must identify its *specific* surviving page;
    // a generic or missing destination cannot establish redirect equivalence.
    const redirects = ledger.filter(row => row.disposition === "D");
    expect(redirects.length).toBeGreaterThanOrEqual(37);
    for (const row of redirects) {
      expect(row.expected_indexability, row.url).toBe("redirect");
      expect(row.redirect_to, row.url).toMatch(/^https:\/\/(?:keeptxred|texasdefined)\.com\//);
    }
    for (const [, path, target] of migrated) {
      const entry = lookup.get(path);
      expect(entry, path + " missing from complete archive").toBeDefined();
      expect(entry, path).toMatchObject({
        disposition: "D",
        expected_indexability: "redirect",
        redirect_to: target,
      });
    }
  });

  it("requires true permanent redirects and 404/410 for retired URLs", () => {
    const moved = {
      ...base, disposition: "D", expected_indexability: "redirect",
      redirect_to: "https://keeptxred.com/news/survivor",
    };
    expect(assess(moved, { status: 301, location: "/news/survivor" }).passedHttpPolicy).toBe(true);
    expect(assess(moved, { status: 302, location: "/news/survivor" }).errors).toContain("missing-permanent-redirect-302");
    expect(assess(moved, { status: 301, location: "/news/other" }).errors).toContain("redirect-target-mismatch");
    const retired = { ...base, disposition: "E", expected_indexability: "none" };
    expect(assess(retired, { status: 404 }).passedHttpPolicy).toBe(true);
    expect(assess(retired, { status: 200 }).errors).toContain("retired-URL-still-serves-200");
  });

  it("reconciles exact one verified existing suppressed-target redirect without extra network requests or blanket policy changes", () => {
    const ledger = loadLedger(readFileSync("docs/recovery/ktr-news-phase2a-disposition-ledger.csv", "utf8"));
    expect(ledger).toHaveLength(388);
    const cohort = selectBatch(ledger, 10).rows;
    const scoped = cohort.filter(row => row.expected_url_state === "existing-noindex-target-redirect-unverified");
    expect(scoped).toHaveLength(1);
    expect(Object.fromEntries(scoped.map(row => [row.url,row.redirect_to]))).toEqual(SUPPRESSED_REDIRECT_TARGETS);
    const unresolved = cohort.filter(row => row.url.includes("ken-paxton-says-trump-s-midterm-convention") && !row.url.includes("2026-10-01"));
    expect(unresolved).toHaveLength(2);
    for (const row of unresolved) {
      expect(row).toMatchObject({disposition:"C",expected_indexability:"noindex",decision_state:"PROVISIONAL_TRIAGE",redirect_to:""});
      const mismatch = assess(row,{status:301,location:"/news/2026-10-01-ken-paxton-says-trump-s-midterm-convention-hurt-his-senate-campaign"},[]);
      expect(reconcileSuppressedRedirectTargets([row],[mismatch])[0].passedHttpPolicy).toBe(false);
    }
    for (const row of scoped) {
      expect(row).toMatchObject({disposition:"D",expected_indexability:"redirect",decision_state:"PROVISIONAL_TRIAGE"});
      const target = cohort.find(item=>item.url===row.redirect_to);
      expect(target).toMatchObject({disposition:"C",expected_indexability:"noindex",decision_state:"PROVISIONAL_TRIAGE"});
      const rows = [row,target];
      const sourceResult = assess(row,{status:301,location:new URL(target.url).pathname},[]);
      const targetResult = assess(target,{status:200,html:html("noindex,follow",target.url)},[]);
      expect(reconcileSuppressedRedirectTargets(rows,[structuredClone(sourceResult),structuredClone(targetResult)])[0].passedHttpPolicy).toBe(true);
      for (const wrong of [
        {status:301},{canonical:""},{canonical:row.url},{robots:"index,follow"},
        {inSitemap:true},{hasNewsArticleSchema:true},{passedHttpPolicy:false},
      ]) expect(reconcileSuppressedRedirectTargets(rows,[structuredClone(sourceResult),{...targetResult,...wrong}])[0].passedHttpPolicy).toBe(false);
      expect(reconcileSuppressedRedirectTargets([row],[structuredClone(sourceResult)])[0].errors).toContain("scoped-redirect-target-not-in-bounded-cohort");
      const tampered = {...row, redirect_to:"https://keeptxred.com/news/incorrect"};
      expect(reconcileSuppressedRedirectTargets([tampered,target],[structuredClone(sourceResult),structuredClone(targetResult)])[0].errors).toContain("unverified-scoped-redirect-mapping");
      expect(reconcileSuppressedRedirectTargets(rows,[assess(row,{status:302,location:new URL(target.url).pathname},[]),targetResult])[0].passedHttpPolicy).toBe(false);
      expect(reconcileSuppressedRedirectTargets(rows,[assess(row,{status:301,location:"/news/other"},[]),targetResult])[0].passedHttpPolicy).toBe(false);
      expect(reconcileSuppressedRedirectTargets(rows,[assess(row,{status:301,location:new URL(target.url).pathname},["<loc>"+row.url+"</loc>"]),targetResult])[0].passedHttpPolicy).toBe(false);
    }
  });

  it("flags unreviewed indexable candidates and never mistakes HTTP pass for editorial certification", () => {
    const pending = { ...base, disposition: "B", expected_indexability: "pending" };
    expect(assess(pending, { status: 200, html: html("index,follow") }).errors).toContain("unreviewed-candidate-indexable");
    const reviewed = assess({ ...base, decision_state: "PROVISIONAL_TRIAGE" }, { status: 200, html: html() });
    expect(reviewed.passedHttpPolicy).toBe(true);
    expect(reviewed.cautions).toContain("editorial-disposition-still-provisional");
  });
});
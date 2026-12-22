import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const migration = "supabase/migrations/20261203193000_add_official_app_store_case_sources.sql";
const validator = "scripts/news/validate-daily-news-migration.mjs";
const source = readFileSync(migration, "utf8");
function verify(sql: string) {
  const dir = mkdtempSync(join(tmpdir(), "ktr-source-citation-"));
  try {
    const fixture = join(dir, "fixture.sql");
    writeFileSync(fixture, sql);
    return spawnSync(process.execPath, [validator, fixture], { encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
describe("exact source citation append publication contract", () => {
  it("accepts the applied source-only change", () => {
    expect(verify(source).status).toBe(0);
  });
  it.each([
    ["image target", source.replace("updated_at = now()", "image_alt_text = 'changed', updated_at = now()")],
    ["quality flags", source.replace("updated_at = now()", "quality_flags = ARRAY[]::text[], updated_at = now()")],
    ["wrong predicate", source.replace("WHERE slug=", "WHERE other=")],
    ["unscoped OR", source.replace("AND NOT", "OR NOT")],
    ["missing guard", source.slice(0, source.indexOf("AND NOT")).trimEnd() + ";"],
    ["extra statement", source + "\nUPDATE public.daily_articles SET title='bad';"],
    ["mismatched guard", source.replace('25a1389.html"}]', 'not-present.html"}]')],
  ])("rejects %s even with valid sources", (_name, fixture) => {
    expect(fixture).not.toBe(source);
    const result = verify(fixture);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("published article image changes");
  });
});

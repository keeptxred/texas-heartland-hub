import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INDEXED_RECOVERY_LASTMOD } from "./indexed-recovery-lastmod";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const inclusiveDays = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;

describe("Recovery 3 government and glossary source examples", () => {
  it("keeps the courthouse examples inside the government hub with the primary source and clear limits", () => {
    const route = read("../routes/texas-government.index.tsx");
    expect(route).toContain("Which office has the court record?");
    for (const term of ["county clerk", "district clerk", "issuing appellate court", "municipal court named on the notice"]) {
      expect(route).toContain(term);
    }
    expect(route).toContain("https://www.txcourts.gov/about-texas-courts/frequently-asked-questions/");
    expect(route).toContain("do not determine whether a record is public");
    expect(route).toContain("does not maintain individual case records");
    expect(read("../routes/sitemap-government[.]xml.ts")).toContain('GOVERNMENT_HUB_MODIFIED = "2026-12-17"');
  });

  it("counts inclusive days in each called session, without double-counting their shared date in the combined span", () => {
    const first = inclusiveDays("2025-07-21", "2025-08-15");
    const second = inclusiveDays("2025-08-15", "2025-09-04");
    expect([first, second, inclusiveDays("2025-07-21", "2025-09-04")]).toEqual([26, 21, 46]);
    const route = read("../routes/glossary.tsx");
    expect(route).toContain("26 calendar days");
    expect(route).toContain("and 21 for its second");
    expect(route).toContain("only once when counting unique calendar dates");
    expect(route).toContain("a ceiling per called session");
    expect(route).toContain("https://lrl.texas.gov/sessions/specialSessions/index.cfm");
    expect(route).toContain('lastVerified="December 8, 2026"');
    expect(route).toContain('dateModified: "2026-12-17"');
    expect(INDEXED_RECOVERY_LASTMOD["/glossary"]).toBe("2026-12-17");
  });
});

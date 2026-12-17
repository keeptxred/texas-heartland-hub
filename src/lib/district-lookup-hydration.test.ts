import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("district lookup progressive enhancement", () => {
  it("keeps controls disabled until the client can handle submission", () => {
    const source = readFileSync("src/routes/find-representative.tsx", "utf8");
    expect(source).toContain("const [lookupReady, setLookupReady] = useState(false)");
    expect(source).toContain("useEffect(() => setLookupReady(true), [])");
    expect(source).toContain("disabled={!lookupReady}");
    expect(source).toContain("disabled={!lookupReady || isLookingUp}");
    expect(source).toMatch(/event\.preventDefault\(\);\s+if \(!lookupReady\) return;/);
    expect(source).toContain("<noscript>");
    expect(source).toContain("https://wrm.capitol.texas.gov/");
    expect(source).toContain('normalized.length < 8');
  });
});

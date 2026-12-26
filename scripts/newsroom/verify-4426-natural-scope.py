"""Select only the existing six-reader-surface audit for exact changed paths."""
import json
import re
import sys

SCOPE = "rows5-13-15-20-29-78"
NEWS_SCOPE = "rows1-12"
COMBINED = NEWS_SCOPE + "," + SCOPE
ROW11 = "row11-shop"
REFERENCE = "rows18-27"
PRODUCT = "rows46-50-shop"
COMPANION = "rows11-46-51-73"
FINAL = "final-six-readers"
BILLS = "bills-default-contrast"
REPRESENTATIVE = "representative-ten-outcomes"
CAPRIGLIONE = "representative-capriglione-historical"
CAPRIGLIONE_MARKER = "scripts/authority/pending-capriglione-historical-context.json"
HD133 = "representative-hd133-staged"
HD133_PROMOTED = "representative-hd133-promoted"
HD133_PROMOTION_NEW = frozenset(["scripts/newsroom/pending-hd133-promotion.json","scripts/authority/verify-hd133-promoted-browser.mjs"])
HD133_PROMOTION_LOCAL = HD133_PROMOTION_NEW | frozenset(["src/lib/representative-quality-gates.ts","docs/operations/representative-authority-inventory.json","docs/operations/representative-authority-inventory.md","src/lib/representative-profile-presentation.test.ts","src/lib/representative-research-expansion.test.ts","src/lib/representative-reviewed-outcomes.test.ts","scripts/authority/representative-house-portrait-ledger.json","scripts/authority/verify-representative-house-portrait-browser.mjs","scripts/authority/verify-representative-pilot-production.py","scripts/legislature/verify-district-route-ownership.mjs","scripts/authority/verify-representative-reviewed-outcomes-browser.mjs"])
HD131_PROMOTED = "representative-hd131-promoted"
HD131_RECOVERY_MARKER = "scripts/newsroom/pending-hd131-promotion-recovery.json"
HD131_RECOVERY_NEW = frozenset([HD131_RECOVERY_MARKER,"scripts/newsroom/hd131-promotion-composite-recovery.py"])
HD131_RECOVERY_LOCAL = HD131_RECOVERY_NEW | frozenset([".github/workflows/live-newsroom-smoke.yml"])
HD131_PROMOTION_NEW = frozenset(["scripts/newsroom/pending-hd131-promotion.json","scripts/authority/verify-hd131-promoted-browser.mjs"])
HD131_PROMOTION_LOCAL = HD131_PROMOTION_NEW | frozenset(["src/lib/representative-quality-gates.ts","docs/operations/representative-authority-inventory.json","docs/operations/representative-authority-inventory.md","src/lib/representative-profile-presentation.test.ts","src/lib/representative-research-expansion.test.ts","src/lib/representative-reviewed-outcomes.test.ts","scripts/authority/representative-house-portrait-ledger.json","scripts/authority/verify-representative-house-portrait-browser.mjs","scripts/authority/verify-representative-pilot-production.py","scripts/legislature/verify-district-route-ownership.mjs","scripts/authority/verify-representative-reviewed-outcomes-browser.mjs"])
HD133_VERIFY_REPAIR_MARKER = "scripts/newsroom/pending-hd133-verifier-repair.json"
HD133_VERIFY_REPAIR_LOCAL = frozenset({HD133_VERIFY_REPAIR_MARKER,"scripts/authority/verify-representative-pilot-production.py","scripts/authority/test_verify_representative_transport.py"})
HD133_MARKER = "scripts/authority/pending-hd133-staged-authority.json"
HD133_NEW = frozenset(["src/data/representative-hd133-reviewed.ts","src/lib/representative-hd133-research.ts","src/lib/representative-hd133-research.test.ts","scripts/authority/pending-hd133-staged-authority.json","scripts/authority/verify-hd133-staged-browser.mjs"])
HD133_LOCAL = HD133_NEW | frozenset(["src/data/representative-authority.ts","src/routes/representatives.$representativeSlug.tsx","src/lib/representative-reviewed-research.ts","src/components/representative-primary-source-research.tsx","src/lib/representative-profile-presentation.test.ts","scripts/legislature/verify-district-route-ownership.mjs", "src/lib/representative-reviewed-outcomes.test.ts"])
HD131 = "representative-hd131-staged"
HD131_MARKER = "scripts/authority/pending-hd131-staged-authority.json"
HD131_NEW = frozenset(["src/data/representative-hd131-reviewed.ts","src/lib/representative-hd131-research.ts","src/lib/representative-hd131-research.test.ts","scripts/authority/pending-hd131-staged-authority.json","scripts/authority/verify-hd131-staged-browser.mjs"])
HD131_LOCAL = HD131_NEW | frozenset(["src/data/representative-authority.ts","src/routes/representatives.$representativeSlug.tsx","src/lib/representative-reviewed-research.ts","src/components/representative-primary-source-research.tsx","src/lib/representative-profile-presentation.test.ts","scripts/legislature/verify-district-route-ownership.mjs", "src/lib/representative-reviewed-outcomes.test.ts","scripts/authority/verify-representative-pilot-production.py","scripts/authority/test_verify_representative_transport.py"])
HD130 = "representative-hd130-staged"
HD130_PROMOTED = "representative-hd130-promoted"
HD130_PROMOTION_NEW = frozenset(["scripts/authority/verify-hd130-promoted-browser.mjs","scripts/newsroom/hd130-promotion-composite-recovery.py","scripts/newsroom/pending-hd130-promotion.json"])
HD130_PROMOTION_LOCAL = HD130_PROMOTION_NEW | frozenset(["src/lib/representative-quality-gates.ts","src/lib/representative-profile-presentation.test.ts","src/lib/representative-research-expansion.test.ts","scripts/legislature/verify-district-route-ownership.mjs","docs/operations/representative-authority-inventory.json","docs/operations/representative-authority-inventory.md",".github/workflows/representative-authority-inventory.yml","scripts/authority/representative-house-portrait-ledger.json","scripts/authority/verify-representative-house-portrait-browser.mjs","scripts/authority/verify-representative-pilot-production.py",".github/workflows/live-newsroom-smoke.yml"])
HD130_MARKER = "scripts/authority/pending-hd130-staged-authority.json"
HD130_RECOVERY_MARKER = "scripts/newsroom/pending-hd130-staged-recovery.json"
HD130_RECOVERY_NEW = frozenset({HD130_RECOVERY_MARKER,"scripts/newsroom/hd130-staged-composite-recovery.py"})
HD130_RECOVERY_LOCAL = HD130_RECOVERY_NEW | frozenset({".github/workflows/live-newsroom-smoke.yml"})
HD130_NEW = frozenset({HD130_MARKER,"src/data/representative-hd130-reviewed.ts","scripts/authority/verify-hd130-staged-browser.mjs"})
HD130_LOCAL = HD130_NEW | frozenset({"src/data/representative-authority.ts","src/lib/representative-profile-presentation.ts","src/lib/representative-profile-presentation.test.ts","src/routes/representatives.$representativeSlug.tsx","scripts/legislature/verify-district-route-ownership.mjs"})
CAPRIGLIONE_LOCAL = frozenset({CAPRIGLIONE_MARKER,"src/routes/representatives.$representativeSlug.tsx","scripts/authority/verify-representative-reviewed-outcomes-browser.mjs","scripts/legislature/verify-district-route-ownership.mjs"})
REP_PATHS = frozenset({"scripts/newsroom/representative-outcomes-composite-recovery.py","scripts/newsroom/pending-representative-outcomes-recovery.json","src/lib/representative-reviewed-outcomes.ts","scripts/authority/representative-reviewed-outcomes-ledger.json","scripts/authority/verify-representative-reviewed-outcomes-browser.mjs"})
HOUSE_RIGHTS = "representative-house-rights"
DIRECTORY_RIGHTS = "representative-directory-rights"
DIRECTORY_ROUTE = "src/routes/representatives.tsx"
DIRECTORY_VERIFIER = "scripts/authority/verify-representative-house-portrait-browser.mjs"
DIRECTORY_FIXTURE = "scripts/legislature/verify-district-route-ownership.mjs"
HOUSE_RIGHTS_PATHS = frozenset({"scripts/authority/representative-house-portrait-ledger.json","scripts/authority/verify-representative-house-portrait-browser.mjs","scripts/newsroom/pending-house-rights-recovery.json","scripts/newsroom/house-rights-composite-recovery.py"})
BILLS_PATHS = frozenset({"scripts/newsroom/verify-bills-final-contrast.mjs", "src/routes/bills/index.tsx", "scripts/newsroom/pending-bills-contrast-recovery.json"})
FINAL_SCRIPT = "scripts/newsroom/verify-final-six-readers.mjs"
FINAL_LOCAL = frozenset({FINAL_SCRIPT, "src/data/final-six-reader-source.test.ts", "src/data/article-bodies.ts"})
COMPANION_NEW = "scripts/newsroom/verify-shop-companions-11-46-51-73.mjs"
COMPANION_LOCAL = frozenset({COMPANION_NEW, "src/lib/indexed-product-companions.test.ts", "src/lib/indexed-product-copy.ts"})
PRODUCT_MODULE = "src/lib/truncated-indexed-product-copy.ts"
PRODUCT_LOCAL = frozenset({PRODUCT_MODULE, "src/lib/truncated-indexed-product-copy.test.ts", "scripts/newsroom/verify-46-50-shop-responsive.mjs", "src/lib/shop-seo.ts"})
PRODUCT_PATHS = PRODUCT_LOCAL | {"src/routes/shop.$productId.tsx", "src/lib/indexed-product-copy.ts"}
BOOTSTRAP = "scripts/newsroom/pending-signed-recovery-11-18-27.json"
ROW11_PATHS = frozenset({BOOTSTRAP, "scripts/newsroom/verify-row11-shop-responsive.mjs", "src/routes/shop.$productId.tsx", "src/components/cart-drawer.tsx", "src/lib/cart-context.tsx", "src/lib/shop-seo.ts"})
REFERENCE_PATHS = frozenset({BOOTSTRAP, "scripts/newsroom/verify-reference-18-27-responsive.mjs", "src/routes/about.tsx", "src/routes/county-elections.tsx", "src/data/counties.ts"})
NEWS_PATHS = frozenset({
    "src/routes/index.tsx",
    "src/routes/news.index.tsx",
    "src/components/current-news-read-notice.tsx",
    "scripts/newsroom/verify-1-12-news-receipts.mjs",
    "src/lib/current-news-snapshot.ts",
    "src/lib/daily-news.functions.ts",
    "scripts/lobbying/responsive-deps/package.json",
    "scripts/lobbying/responsive-deps/package-lock.json",
})
SHARED = frozenset({".github/workflows/verify-live-civic-guide-14-19.yml", "scripts/newsroom/verify-4426-natural-scope.py"})
PATHS = frozenset({
    ".github/workflows/verify-live-civic-guide-14-19.yml",
    "scripts/newsroom/verify-4426-natural-scope.py",
    "scripts/newsroom/verify-4426-responsive.mjs",
    "scripts/lobbying/responsive-deps/package.json",
    "scripts/lobbying/responsive-deps/package-lock.json",
    "src/routes/texas-politics.index.tsx",
    "src/routes/register-to-vote.tsx",
    "src/routes/happening-now.tsx",
    "src/routes/privacy.tsx",
    "src/routes/shop.index.tsx",
    "src/routes/shop.$productId.tsx",
    "src/routes/sitemap-pages[.]xml.ts",
    "src/lib/shop-seo.ts",
    "src/lib/current-news-snapshot.ts",
    "src/lib/daily-news.functions.ts",
})
SHA = re.compile(r"[0-9a-f]{40}")
STATUS = frozenset({"added", "removed", "modified", "renamed", "copied", "changed", "unchanged"})


def selected(pages, sha):
    if not isinstance(sha, str) or not SHA.fullmatch(sha) or not isinstance(pages, list) or not pages or len(pages) > 30:
        raise ValueError("invalid bounded commit pages")
    seen = set()
    touched = set()
    product_module_created = False
    companion_created = False
    final_created = False
    capriglione_created = False
    hd130_created = set()
    hd133_created = set()
    hd131_created = set()
    hd133_promotion_created = set()
    hd131_promotion_created = set()
    hd131_recovery_created = set()
    hd133_verify_repair_created = False
    hd130_recovery_created = set()
    hd130_promotion_created = set()
    parent = None
    for i, page in enumerate(pages):
        if not isinstance(page, dict) or page.get("sha") != sha:
            raise ValueError("commit identity mismatch")
        parents = page.get("parents")
        if not isinstance(parents, list) or len(parents) != 1 or not isinstance(parents[0], dict) or not isinstance(parents[0].get("sha"), str) or not SHA.fullmatch(parents[0]["sha"]):
            raise ValueError("unsupported commit ancestry")
        if parent is None:
            parent = parents[0]["sha"]
        if parents[0]["sha"] != parent or parent == sha:
            raise ValueError("commit ancestry changed")
        files = page.get("files")
        if not isinstance(files, list) or not files or len(files) > 100 or (i + 1 < len(pages) and len(files) != 100):
            raise ValueError("missing or truncated change list")
        for row in files:
            if not isinstance(row, dict) or not isinstance(row.get("filename"), str) or not row["filename"] or row["filename"] in seen or row.get("status") not in STATUS:
                raise ValueError("invalid or duplicate file change")
            name = row["filename"]
            seen.add(name)
            if name in HD130_PROMOTION_NEW and row["status"] == "added":
                hd130_promotion_created.add(name)
            if name in HD130_RECOVERY_NEW and row["status"] == "added":
                hd130_recovery_created.add(name)
            if name == HD133_VERIFY_REPAIR_MARKER and row["status"] == "added":
                hd133_verify_repair_created = True
            if name in HD133_PROMOTION_NEW and row["status"] == "added":
                hd133_promotion_created.add(name)
            if name in HD131_PROMOTION_NEW and row["status"] == "added":
                hd131_promotion_created.add(name)
            if name in HD131_RECOVERY_NEW and row["status"] == "added":
                hd131_recovery_created.add(name)
            if name in HD133_NEW and row["status"] == "added":
                hd133_created.add(name)
            if name in HD131_NEW and row["status"] == "added":
                hd131_created.add(name)
            if name in HD130_NEW and row["status"] == "added":
                hd130_created.add(name)
            if name == CAPRIGLIONE_MARKER and row["status"] == "added":
                capriglione_created = True
            if name == FINAL_SCRIPT and row["status"] == "added":
                final_created = True
            if name == COMPANION_NEW and row["status"] == "added":
                companion_created = True
            if name == PRODUCT_MODULE and row["status"] == "added":
                product_module_created = True
            if row.get("status") != "unchanged":
                touched.add(name)
            if row["status"] in ("renamed", "copied"):
                old = row.get("previous_filename")
                if not isinstance(old, str) or not old or old == name:
                    raise ValueError("missing original changed file")
                touched.add(old)
    if len(seen) >= 3000:
        raise ValueError("GitHub commit changed-file limit reached")
    # The exact ID/source-pinned fallback addition receives only its two-product scope.
    # Other changes to shared SEO or the product route retain all prior scopes.
    if product_module_created and touched == (PRODUCT_LOCAL | SHARED):
        return PRODUCT
    if companion_created and touched == (COMPANION_LOCAL | SHARED):
        return COMPANION
    if final_created and touched == (FINAL_LOCAL | SHARED):
        return FINAL
    if hd130_promotion_created == HD130_PROMOTION_NEW and touched == (HD130_PROMOTION_LOCAL | SHARED):
        return HD130_PROMOTED
    if hd130_recovery_created == HD130_RECOVERY_NEW and touched == (HD130_RECOVERY_LOCAL | SHARED):
        return HD130
    if hd133_verify_repair_created and touched == (HD133_VERIFY_REPAIR_LOCAL | SHARED):
        return HD133
    if hd133_promotion_created == HD133_PROMOTION_NEW and touched == (HD133_PROMOTION_LOCAL | SHARED):
        return HD133_PROMOTED
    if hd131_promotion_created == HD131_PROMOTION_NEW and touched == (HD131_PROMOTION_LOCAL | SHARED):
        return HD131_PROMOTED
    if hd131_recovery_created == HD131_RECOVERY_NEW and touched == (HD131_RECOVERY_LOCAL | SHARED):
        return HD131_PROMOTED
    if hd133_created == HD133_NEW and touched == (HD133_LOCAL | SHARED):
        return HD133
    if hd131_created == HD131_NEW and touched == (HD131_LOCAL | SHARED):
        return HD131
    if hd130_created == HD130_NEW and touched == (HD130_LOCAL | SHARED):
        return HD130
    if capriglione_created and touched == (CAPRIGLIONE_LOCAL | SHARED):
        return CAPRIGLIONE
    scopes = []
    if NEWS_PATHS.intersection(touched):
        scopes.append(NEWS_SCOPE)
    if (PATHS - SHARED).intersection(touched) or "src/lib/indexed-product-copy.ts" in touched:
        scopes.append(SCOPE)
    if ROW11_PATHS.intersection(touched) or "src/lib/indexed-product-copy.ts" in touched:
        scopes.append(ROW11)
    if REFERENCE_PATHS.intersection(touched):
        scopes.append(REFERENCE)
    if PRODUCT_PATHS.intersection(touched):
        scopes.append(PRODUCT)
    if COMPANION_LOCAL.intersection(touched) or {"src/routes/shop.$productId.tsx", "src/lib/shop-seo.ts"}.intersection(touched):
        scopes.append(COMPANION)
    if (FINAL_LOCAL - {"src/data/article-bodies.ts"}).intersection(touched):
        scopes.append(FINAL)
    if BILLS_PATHS.intersection(touched):
        scopes.append(BILLS)
    directory_only = DIRECTORY_ROUTE in touched and not (((HOUSE_RIGHTS_PATHS - {DIRECTORY_VERIFIER}) | {"src/data/representatives.ts", "src/data/texas-legislators.generated.ts", "src/routes/representatives.$representativeSlug.tsx"}) & touched)
    if directory_only:
        scopes.append(DIRECTORY_RIGHTS)
    elif HOUSE_RIGHTS_PATHS.intersection(touched) or DIRECTORY_ROUTE in touched:
        scopes.append(HOUSE_RIGHTS)
    if REP_PATHS.intersection(touched):
        scopes.append(REPRESENTATIVE)
    if not scopes and SHARED.intersection(touched):
        scopes.append(SCOPE)
    return ",".join(scopes)


def self_test():
    sha, parent = "a" * 40, "b" * 40
    def row(path, status="modified", **kw):
        return dict(filename=path, status=status, **kw)
    def page(rows, **kw):
        return dict(sha=sha, parents=[{"sha": parent}], files=rows) | kw
    assert selected([page([row("src/routes/shop.index.tsx")])], sha) == SCOPE
    assert selected([page([row("src/routes/shop.$productId.tsx")])], sha) == SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page([row("src/routes/shop-seo.ts")])], sha) == ""
    assert selected([page([row("src/lib/shop-seo.ts")])], sha) == SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page([row("src/routes/bills.tsx")])], sha) == ""
    assert selected([page([row("x/src/routes/shop.index.tsx")])], sha) == ""
    assert selected([page([row("src/routes/shop.index.tsx", "unchanged")])], sha) == ""
    assert selected([page([row("moved", "renamed", previous_filename="src/routes/shop.index.tsx")])], sha) == SCOPE
    assert selected([page([row("src/routes/shop.index.tsx", "removed")])], sha) == SCOPE
    full = [row("unrelated/" + str(i)) for i in range(100)]
    assert selected([page(full), page([row("src/routes/privacy.tsx")])], sha) == SCOPE
    assert selected([page(full), page([row("unrelated/last")])], sha) == ""
    assert all(selected([page([row(x)])], sha) == (COMBINED if x in PATHS else NEWS_SCOPE) for x in NEWS_PATHS)
    assert selected([page([row(BOOTSTRAP)])], sha) == ROW11 + "," + REFERENCE
    assert selected([page([row(BOOTSTRAP), row(".github/workflows/verify-live-civic-guide-14-19.yml")])], sha) == ROW11 + "," + REFERENCE
    for x in ROW11_PATHS - {BOOTSTRAP}: assert selected([page([row(x)])], sha) == (SCOPE + "," if x in PATHS else "") + ROW11 + ("," + PRODUCT if x in PRODUCT_PATHS else "") + ("," + COMPANION if x in {"src/routes/shop.$productId.tsx", "src/lib/shop-seo.ts"} else "")
    for x in REFERENCE_PATHS - {BOOTSTRAP}: assert selected([page([row(x)])], sha) == REFERENCE
    assert selected([page([row("src/routes/index.tsx"), row("src/routes/about.tsx"), row("src/routes/shop.index.tsx"), row(BOOTSTRAP)])], sha) == COMBINED + "," + ROW11 + "," + REFERENCE
    assert selected([page([row("src/routes/index.tsx"), row(".github/workflows/verify-live-civic-guide-14-19.yml")])], sha) == NEWS_SCOPE
    assert selected([page([row("src/routes/index.tsx"), row("src/routes/shop.index.tsx")])], sha) == COMBINED
    first_product_patch = [row(x, "added" if x == PRODUCT_MODULE else "modified") for x in PRODUCT_LOCAL | SHARED]
    assert selected([page(first_product_patch)],sha)==PRODUCT
    assert selected([page([row(x) for x in PRODUCT_LOCAL | SHARED])],sha)==SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page(first_product_patch+[row("src/routes/privacy.tsx")])],sha)==SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page([row(PRODUCT_MODULE),row("src/lib/shop-seo.ts"),row("src/routes/privacy.tsx")])], sha) == SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page([row(PRODUCT_MODULE)])],sha)==PRODUCT
    assert selected([page([row("scripts/newsroom/verify-46-50-shop-responsive.mjs")])],sha)==PRODUCT
    first_companion_patch = [row(x, "added" if x == COMPANION_NEW else "modified") for x in COMPANION_LOCAL | SHARED]
    assert selected([page(first_companion_patch)],sha)==COMPANION
    assert selected([page([row(x) for x in COMPANION_LOCAL | SHARED])],sha)==SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page(first_companion_patch+[row("src/routes/privacy.tsx")])],sha)==SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    assert selected([page([row("src/lib/indexed-product-copy.ts")])],sha)==SCOPE + "," + ROW11 + "," + PRODUCT + "," + COMPANION
    first_final_patch = [row(x,"added" if x==FINAL_SCRIPT else "modified") for x in FINAL_LOCAL | SHARED]
    assert selected([page(first_final_patch)],sha)==FINAL
    assert selected([page(first_final_patch+[row("src/routes/privacy.tsx")])],sha)==SCOPE + "," + FINAL
    assert selected([page([row("src/data/article-bodies.ts")])],sha)==""
    assert selected([page([row(FINAL_SCRIPT)])],sha)==FINAL
    assert selected([page([row(x) for x in BILLS_PATHS | SHARED])],sha)==BILLS
    assert selected([page([row("src/routes/bills/index.tsx")])],sha)==BILLS
    assert selected([page([row("scripts/newsroom/verify-bills-final-contrast.mjs")])],sha)==BILLS
    assert selected([page([row("src/routes/bills/index.tsx"),row("src/routes/privacy.tsx")])],sha)==SCOPE + "," + BILLS
    assert selected([page([row("scripts/newsroom/pending-bills-contrast-recovery.json","added"),row("scripts/newsroom/bills-composite-recovery.py","added"),row(".github/workflows/live-newsroom-smoke.yml"),row(".github/workflows/verify-live-civic-guide-14-19.yml"),row("scripts/newsroom/verify-4426-natural-scope.py")])],sha)==BILLS
    assert selected([page([row(x) for x in HOUSE_RIGHTS_PATHS | SHARED])],sha)==HOUSE_RIGHTS
    assert selected([page([row(x) for x in {DIRECTORY_ROUTE,DIRECTORY_VERIFIER,DIRECTORY_FIXTURE} | SHARED])],sha)==DIRECTORY_RIGHTS
    assert selected([page([row(DIRECTORY_ROUTE)])],sha)==DIRECTORY_RIGHTS
    assert selected([page([row(DIRECTORY_ROUTE),row(DIRECTORY_VERIFIER),row("src/routes/privacy.tsx")])],sha)==SCOPE+","+DIRECTORY_RIGHTS
    assert selected([page([row(DIRECTORY_ROUTE),row("scripts/authority/representative-house-portrait-ledger.json")])],sha)==HOUSE_RIGHTS
    assert selected([page([row(DIRECTORY_ROUTE),row("scripts/newsroom/pending-house-rights-recovery.json")])],sha)==HOUSE_RIGHTS
    assert selected([page([row("scripts/authority/representative-house-portrait-ledger.json","added")])],sha)==HOUSE_RIGHTS
    assert selected([page([row("scripts/authority/representative-house-portrait-ledger.json"),row("src/routes/privacy.tsx")])],sha)==SCOPE+","+HOUSE_RIGHTS
    assert selected([page([row("src/lib/representative-profile-presentation.ts")])],sha)==""
    assert selected([page([row("scripts/newsroom/pending-house-rights-recovery.json","added"),row("scripts/newsroom/house-rights-composite-recovery.py","added"),row(".github/workflows/live-newsroom-smoke.yml"),row(".github/workflows/verify-live-civic-guide-14-19.yml"),row("scripts/newsroom/verify-4426-natural-scope.py")])],sha)==HOUSE_RIGHTS
    assert selected([page([row(x) for x in REP_PATHS | SHARED])],sha)==REPRESENTATIVE
    cap=[row(x,"added" if x==CAPRIGLIONE_MARKER else "modified") for x in CAPRIGLIONE_LOCAL|SHARED]
    assert selected([page(cap)],sha)==CAPRIGLIONE
    assert selected([page([row(x) for x in CAPRIGLIONE_LOCAL|SHARED])],sha)==REPRESENTATIVE
    assert selected([page(cap+[row("src/routes/privacy.tsx")])],sha)==SCOPE+","+REPRESENTATIVE
    assert selected([page([row(CAPRIGLIONE_MARKER,"added")])],sha)==""
    hd133_repair=[row(x,"added" if x==HD133_VERIFY_REPAIR_MARKER else "modified") for x in HD133_VERIFY_REPAIR_LOCAL|SHARED]
    assert selected([page(hd133_repair)],sha)==HD133
    assert HD133 not in selected([page([row(x) for x in HD133_VERIFY_REPAIR_LOCAL|SHARED])],sha)
    assert HD133 not in selected([page(hd133_repair+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD133_VERIFY_REPAIR_LOCAL | SHARED:
        assert HD133 not in selected([page([r for r in hd133_repair if r["filename"]!=missing])],sha)
    hd133p=[row(x,"added" if x in HD133_PROMOTION_NEW else "modified") for x in HD133_PROMOTION_LOCAL|SHARED]
    assert selected([page(hd133p)],sha)==HD133_PROMOTED
    assert HD133_PROMOTED not in selected([page([row(x) for x in HD133_PROMOTION_LOCAL|SHARED])],sha)
    assert HD133_PROMOTED not in selected([page(hd133p+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD133_PROMOTION_LOCAL | SHARED:
        assert HD133_PROMOTED not in selected([page([r for r in hd133p if r["filename"]!=missing])],sha)
    hd131p=[row(x,"added" if x in HD131_PROMOTION_NEW else "modified") for x in HD131_PROMOTION_LOCAL|SHARED]
    assert selected([page(hd131p)],sha)==HD131_PROMOTED
    assert HD131_PROMOTED not in selected([page([row(x) for x in HD131_PROMOTION_LOCAL|SHARED])],sha)
    assert HD131_PROMOTED not in selected([page(hd131p+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD131_PROMOTION_LOCAL | SHARED:
        assert HD131_PROMOTED not in selected([page([r for r in hd131p if r["filename"]!=missing])],sha)
    hd131r=[row(x,"added" if x in HD131_RECOVERY_NEW else "modified") for x in HD131_RECOVERY_LOCAL|SHARED]
    assert selected([page(hd131r)],sha)==HD131_PROMOTED
    assert HD131_PROMOTED not in selected([page([row(x) for x in HD131_RECOVERY_LOCAL|SHARED])],sha)
    assert HD131_PROMOTED not in selected([page(hd131r+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD131_RECOVERY_LOCAL | SHARED:
        assert HD131_PROMOTED not in selected([page([r for r in hd131r if r["filename"]!=missing])],sha)
    hd133=[row(x,"added" if x in HD133_NEW else "modified") for x in HD133_LOCAL|SHARED]
    assert selected([page(hd133)],sha)==HD133
    assert HD133 not in selected([page([row(x) for x in HD133_LOCAL|SHARED])],sha)
    assert HD133 not in selected([page(hd133+[row("src/routes/privacy.tsx")])],sha)
    assert selected([page([row(HD133_MARKER,"added")])],sha)==""
    for missing in HD133_LOCAL | SHARED:
        assert HD133 not in selected([page([r for r in hd133 if r["filename"]!=missing])],sha)
    hd131=[row(x,"added" if x in HD131_NEW else "modified") for x in HD131_LOCAL|SHARED]
    assert selected([page(hd131)],sha)==HD131
    assert HD131 not in selected([page([row(x) for x in HD131_LOCAL|SHARED])],sha)
    assert HD131 not in selected([page(hd131+[row("src/routes/privacy.tsx")])],sha)
    assert selected([page([row(HD131_MARKER,"added")])],sha)==""
    for missing in HD131_LOCAL | SHARED:
        assert HD131 not in selected([page([r for r in hd131 if r["filename"]!=missing])],sha)
    hd=[row(x,"added" if x in HD130_NEW else "modified") for x in HD130_LOCAL|SHARED]
    assert selected([page(hd)],sha)==HD130
    assert HD130 not in selected([page([row(x) for x in HD130_LOCAL|SHARED])],sha)
    assert HD130 not in selected([page(hd+[row("src/routes/privacy.tsx")])],sha)
    assert selected([page([row(HD130_MARKER,"added")])],sha)==""
    for missing in HD130_NEW:
        assert HD130 not in selected([page([r for r in hd if r["filename"]!=missing])],sha)
    hdre=[row(x,"added" if x in HD130_RECOVERY_NEW else "modified") for x in HD130_RECOVERY_LOCAL|SHARED]
    assert selected([page(hdre)],sha)==HD130
    assert HD130 not in selected([page([row(x) for x in HD130_RECOVERY_LOCAL|SHARED])],sha)
    assert HD130 not in selected([page(hdre+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD130_RECOVERY_NEW:
        assert HD130 not in selected([page([r for r in hdre if r["filename"]!=missing])],sha)
    hdpr=[row(x,"added" if x in HD130_PROMOTION_NEW else "modified") for x in HD130_PROMOTION_LOCAL|SHARED]
    assert selected([page(hdpr)],sha)==HD130_PROMOTED
    assert HD130_PROMOTED not in selected([page([row(x) for x in HD130_PROMOTION_LOCAL|SHARED])],sha)
    assert HD130_PROMOTED not in selected([page(hdpr+[row("src/routes/privacy.tsx")])],sha)
    for missing in HD130_PROMOTION_NEW:
        assert HD130_PROMOTED not in selected([page([r for r in hdpr if r["filename"]!=missing])],sha)
    receipt_paths={"scripts/news/validate-relayed-google-rotation.test.mjs","src/routes/api/public/hooks/ingest-feeds.ts","src/lib/ingest-selection-identity.ts","scripts/news/smoke-live-newsroom.mjs","scripts/news/ingestion-selection-identity.mjs","scripts/news/ingestion-selection-identity.check.mjs"}
    marker_paths={"scripts/newsroom/representative-outcomes-composite-recovery.py","scripts/newsroom/pending-representative-outcomes-recovery.json"}
    assert selected([page([row(x) for x in receipt_paths|marker_paths|SHARED])],sha)==REPRESENTATIVE
    assert selected([page([row(x) for x in receipt_paths])],sha)==""
    assert selected([page([row(x) for x in receipt_paths|{"src/routes/privacy.tsx"}])],sha)==SCOPE
    assert selected([page([row("scripts/newsroom/representative-outcomes-composite-recovery.py","added"),row("scripts/newsroom/pending-representative-outcomes-recovery.json","added"),row(".github/workflows/live-newsroom-smoke.yml"),row(".github/workflows/verify-live-civic-guide-14-19.yml"),row("scripts/newsroom/verify-4426-natural-scope.py")])],sha)==REPRESENTATIVE
    assert selected([page([row("src/lib/representative-reviewed-outcomes.ts","added")])],sha)==REPRESENTATIVE
    assert selected([page([row("src/lib/representative-reviewed-outcomes.ts"),row("src/routes/privacy.tsx")])],sha)==SCOPE+","+REPRESENTATIVE
    assert selected([page([row("src/lib/representative-profile-presentation.ts")])],sha)==""
    assert selected([page([row(x) for x in REP_PATHS | HOUSE_RIGHTS_PATHS | SHARED])],sha)==HOUSE_RIGHTS+","+REPRESENTATIVE
    negatives = [
        [],
        [page([row("x")], sha="c" * 40)],
        [page([row("x")], parents=[])],
        [page([row("x")], parents=[{"sha": parent}, {"sha": "c" * 40}])],
        [page([row("x")], parents=[{"sha": sha}])],
        [page([])],
        [page([row("x"), row("x")])],
        [page([row("x", "unknown")])],
        [page([row("x", "renamed")])],
        [page([row("x")]), page([row("y")])],
        [page(full), page([row("unrelated/1")])],
        [page(full), page([row("x")], parents=[{"sha": "c" * 40}])],
        [page([row("x"), {}])],
        [page([row("x")] * 101)],
        [page([row("f/" + str(i) + "/" + str(j)) for j in range(100)]) for i in range(30)],
    ]
    for invalid in negatives:
        try:
            selected(invalid, sha)
        except ValueError:
            continue
        raise AssertionError("malformed pagination accepted")
    print(f"{len(NEWS_PATHS) + len(ROW11_PATHS) + len(REFERENCE_PATHS) + 56} positive/skip controls and {len(negatives)} negative controls passed")


if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]:
        self_test()
    elif len(sys.argv) == 2:
        try:
            scope = selected(json.load(sys.stdin), sys.argv[1])
        except (ValueError, TypeError):
            sys.exit("Automatic scope refused: exact changed-path proof unavailable; no browser run")
        print("selected=" + scope)
        print("Selected scoped audit: " + scope if scope else "Unrelated exact protected change; browser audit not launched", file=sys.stderr)
    else:
        sys.exit("Expected exact commit SHA or --self-test")

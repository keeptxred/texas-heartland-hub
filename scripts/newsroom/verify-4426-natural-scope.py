"""Select only the existing six-reader-surface audit for exact changed paths."""
import json
import re
import sys

SCOPE = "rows5-13-15-20-29-78"
NEWS_SCOPE = "rows1-12"
COMBINED = "rows1-12-and-5-13-15-20-29-78"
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
            if row.get("status") != "unchanged":
                touched.add(name)
            if row["status"] in ("renamed", "copied"):
                old = row.get("previous_filename")
                if not isinstance(old, str) or not old or old == name:
                    raise ValueError("missing original changed file")
                touched.add(old)
    if len(seen) >= 3000:
        raise ValueError("GitHub commit changed-file limit reached")
    news = bool(NEWS_PATHS.intersection(touched))
    six = bool((PATHS - SHARED).intersection(touched))
    if news and six:
        return COMBINED
    if news:
        return NEWS_SCOPE
    return SCOPE if six or SHARED.intersection(touched) else ""


def self_test():
    sha, parent = "a" * 40, "b" * 40
    def row(path, status="modified", **kw):
        return dict(filename=path, status=status, **kw)
    def page(rows, **kw):
        return dict(sha=sha, parents=[{"sha": parent}], files=rows) | kw
    assert all(selected([page([row(x)])], sha) == (COMBINED if x in NEWS_PATHS else SCOPE) for x in PATHS)
    assert selected([page([row("src/routes/bills.tsx")])], sha) == ""
    assert selected([page([row("x/src/routes/shop.index.tsx")])], sha) == ""
    assert selected([page([row("src/routes/shop.index.tsx", "unchanged")])], sha) == ""
    assert selected([page([row("moved", "renamed", previous_filename="src/routes/shop.index.tsx")])], sha) == SCOPE
    assert selected([page([row("src/routes/shop.index.tsx", "removed")])], sha) == SCOPE
    full = [row("unrelated/" + str(i)) for i in range(100)]
    assert selected([page(full), page([row("src/routes/privacy.tsx")])], sha) == SCOPE
    assert selected([page(full), page([row("unrelated/last")])], sha) == ""
    assert all(selected([page([row(x)])], sha) == (COMBINED if x in PATHS else NEWS_SCOPE) for x in NEWS_PATHS)
    assert selected([page([row("src/routes/index.tsx"), row(".github/workflows/verify-live-civic-guide-14-19.yml")])], sha) == NEWS_SCOPE
    assert selected([page([row("src/routes/index.tsx"), row("src/routes/shop.index.tsx")])], sha) == COMBINED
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
    print(f"{len(PATHS) + len(NEWS_PATHS) + 9} positive/skip controls and {len(negatives)} negative controls passed")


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

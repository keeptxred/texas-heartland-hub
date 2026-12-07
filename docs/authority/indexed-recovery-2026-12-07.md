# December 7, 2026 indexed URL recovery

Owner-reported Search Console examples: 77 (compared with the preserved 92-row historical list from #3772). The exact rows and reported crawl dates are stored in `scripts/authority/indexed-authority-snapshot-2026-12-07.json`. These are not newly obtained Google inspection results.

## Baseline production observations

- 69 distinct canonical URLs: direct HTTP 200, one H1, self canonical, indexable, present in the submitted sitemap inventory.
- Seven seasonally retired election routes: HTTP 404 with noindex, absent from sitemaps. Preserve the retirement policy.
- One www alias: HTTP 308 to the canonical apex school finance article; the alias is absent from sitemaps.
- 15 child sitemaps, 641 distinct submitted URLs, no sitemap retrieval errors during this baseline scan.
- Of the 15 historical examples no longer listed, six continue serving canonical indexable pages and are sitemap-listed; seven were retired intentionally and two migrated to TexasDefined. The Search Console examples do not include exclusion reasons; the separate stored inspection data below provides Google-side evidence.
- Server-rendered main-content graph: 67 of the 69 retained URLs were reachable from the homepage through the retained cohort. Houston and the historical Axiom Space article were disconnected in that graph. Navigation/footer links do not substitute for this check.
- The Texas Case is indexable and linked from the homepage, but had a duplicate main landmark. Split PageHero headings had no explicit separating whitespace in text extraction. Homepage evidence still referred to replaced wording from before the December 7 redesign.

## Stored Google URL Inspection evidence (read December 7)

All 69 retained canonical URLs have a latest stored PASS / Submitted and indexed verdict. For the six absent historical examples, stored inspections dated December 4–6 report:

- Open meetings guide, Happening Now, constitutional amendments, and Border Bureau: crawled, currently not indexed; successful fetch and indexing allowed.
- Find representative: duplicate coverage label, though the stored Google-selected and declared canonicals both equal the current apex URL. The public address lookup differs from the representative directory; preserve both useful routes.
- ISD district tax guide: historic November 5 crawl returned 404. The rebuilt route now serves substantive content, HTTP 200, self canonical and sitemap presence.
- Border Bureau's July crawl recorded an obsolete www declared canonical; the current public response declares the apex canonical.
- Separately, Texas Case was unknown to Google in the December 6 inspection. It is currently linked directly from the homepage and exists in both page and priority sitemaps.

These are stored historical crawl observations, not live indexing results. Four crawled exclusions do not by themselves establish a technical defect; all six current pages have contextual inbound links from the retained cohort. Keep the existing inspection rotation and editorial review rather than inventing a cause or repeatedly resubmitting pages.

## Changes

Add contextual links from news and economic reporting to Houston and from Houston and the economy guide to the dated Axiom record. Restore the semantic heading separator and a single main landmark on Texas Case. Record the actual December 7 content changes in both applicable sitemap families. Align homepage regression evidence with the new visible source-navigation wording and extend the existing live audit to check the exact 77-row cohort's HTTP dispositions and homepage reachability without another crawl job.

## Acceptance

The live audit is diagnostic on pull requests and enforced on successful deployment and scheduled review. Verify all 69 canonical URLs remain eligible, 69/69 reachable by contextual links, seven retired routes remain excluded, the permanent www alias remains excluded, and the 92-row history stays intact. Separately verify the modified sitemap dates and Texas Case landmark. Do not change reviewed dates merely from a technical probe.

Google indexation, recrawl timing and reasons for exclusions remain separate Google-side evidence. No mass URL submission, revival of retired material, or fabricated modification dates.

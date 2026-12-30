import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const REPO = "keeptxred/texas-heartland-hub";
export const MARKER = ".github/ktr-readonly-release-intent.json";
export const BOOTSTRAP_PARENT = "72e6fc6a4fe72fff64da7c0a258dc4cdbe27ae62";
export const BOOTSTRAP_PATHS = {
  ".github/workflows/deploy-cloudflare-after-verify.yml": {
    "old": "bbbb476abbe80892b04009cff9830625655787bd",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/live-newsroom-smoke.yml": {
    "old": "0f9e31e5117844a424ccfb6ee320d564b1c8c69d",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/research-newsroom-evidence.yml": {
    "old": "e54701ae89bfcf05f7dc9fc7b71c28572c2dd69f",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/ensure-cloudflare-production-current.yml": {
    "old": "aa7c136557e6475dcbb77256f335a0fc88d755ca",
    "mode": "100644",
    "status": "M"
  },
  "src/routes/api/public/hooks/ingest-feeds.ts": {
    "old": "9c8ccc2a1b745d5e9c215b19bd1a65d3679f9889",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/smoke-live-newsroom.mjs": {
    "old": "3b8cbd4d43c87fa0e98d7e879de349ea8e9f8504",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/ingestion-selection-identity.check.mjs": {
    "old": "4d046cf475c19ef75ebc049d05490bcd2c01e28a",
    "mode": "100644",
    "status": "M"
  },
  "src/routeTree.gen.ts": {
    "old": "26ea937895a08f6310814bc9a2a2cb244987fda4",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/live-newsroom-smoke-deploy-order.test.mjs": {
    "old": "5f00ab217575ba8cf1f01f2bea18ad3a92906c91",
    "mode": "100644",
    "status": "M"
  },
  "src/lib/verified-deploy-dedup-contract.test.ts": {
    "old": "4196683f02f569fe45dfbad7fecf9ab883618aa2",
    "mode": "100644",
    "status": "M"
  },
  ".github/ktr-readonly-release-intent.json": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/read-only-release-policy.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/read-only-release-policy.test.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/source-read-only-receipt.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/source-read-only-receipt.test.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "src/routes/api/public/hooks/inspect-feed-sources.ts": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "src/lib/ingest-read-only-contract.test.ts": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  ".github/workflows/publication-writers.yml": {
    "old": "17980d110991d64dc1e957e2b50529fbdb32711a",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/editorial-acceptance.yml": {
    "old": "5e0f419b064fac2502207593c29592957ea37be4",
    "mode": "100644",
    "status": "M"
  }
};
export const READER_SCOPES = {
  "reader-stage-1": {
    "src/lib/authority-relationships-cache.test.ts": {
      "old": null,
      "post": "f02bc52895bec573a4ad4eb37811f7db67a5d920",
      "status": "A",
      "mode": "100644"
    },
    "src/lib/authority-relationships.ts": {
      "old": "ac596ae1a36c23118a24a2707de0332eba1e939a",
      "post": "97f9b75f32b14e943ca44bc3607d90c25ef5ca6c",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-2": {
    "scripts/seo/validate.mjs": {
      "old": "5c75c607d005c73ccab81353cc490aacb4617123",
      "post": "c96692a021eeb751b4c02e247f96c3a37cda7f25",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/google-discover-image-contract.test.ts": {
      "old": "d74133a218d436d8fa47513340dd5620e4562df7",
      "post": "55ea2bbf69a2a66c0797da83ae88ac3a8fe479bd",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/google-news-pipeline-contract.test.ts": {
      "old": "d00c95a0506c3800a04fa858401c1824aad7d90b",
      "post": "5ab25079aa0289e4019ee8c08055367d29ed182f",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/news-article-search-metadata.test.ts": {
      "old": null,
      "post": "fecc02e9e7c6e5f0bccd759eb3a3a8a9a8a3ee2a",
      "status": "A",
      "mode": "100644"
    },
    "src/lib/news-article-search-metadata.ts": {
      "old": null,
      "post": "f38fcca44f5a67a8b2ca19845488369796c74288",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/news.$slug.tsx": {
      "old": "f99c4e4b972f88a5551b65c856808fcf19dae3ce",
      "post": "3a977872501232c66a600b9e780ef5cac8c68f93",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/news.aeo-contract.test.ts": {
      "old": "29f06f2497f1a69fd0c79148a7aef86bf43ddba3",
      "post": "6e7f772cbdce9555ef5f5be2710d9ff20fa7d824",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/texas-border-security.tsx": {
      "old": "b3f833749d629b97f999652f611d36359591f490",
      "post": "2460d08859bcba18dc91c46f11cf16b7d067e2f3",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-3": {
    "src/routes/texas-legislature.committees.index.test.ts": {
      "old": null,
      "post": "3d96620ccfcc3a997043c2e7ea9ee81abf3d56b7",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/texas-legislature.committees.index.tsx": {
      "old": "2076a6ee0a4b1b913300a9dad6ac947aa45523cd",
      "post": "f9fae6aa9d8895af9128322f3eb0a6920f8036d7",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-5-government-history": {
    "src/components/government-history-authority-page.tsx": {
      "old": "bb87cb91b633d8bd28d7481094e85c860a2a2ebe",
      "post": "d29b661a704395f1f4f6ac77a36fce9c46ba55ee",
      "status": "M",
      "mode": "100644"
    },
    "src/components/texas-supreme-court-history-page.tsx": {
      "old": "0256fbab83ab5c0299f4f988c6d21a811c4b27b1",
      "post": "6947982173b700cdf82a8cebeece2ee73e863658",
      "status": "M",
      "mode": "100644"
    },
    "src/components/texas-court-of-criminal-appeals-history-page.tsx": {
      "old": "ddf6284417e7d18ff33e50361081251594309c7f",
      "post": "4546118e64f51cb6ed0fcbc5b1b3ff1547d30379",
      "status": "M",
      "mode": "100644"
    },
    "src/components/texas-judicial-selection-history-page.tsx": {
      "old": "c773f21a28c5ecd4cb640e7c7732463728c5b30b",
      "post": "38f2db1dbd455516d0b723532737f527b952f785",
      "status": "M",
      "mode": "100644"
    },
    "src/components/government-history-social-metadata.test.ts": {
      "old": null,
      "post": "84b1866cd6748aeb875e3a42e46c03da8067c744",
      "status": "A",
      "mode": "100644"
    }
  },
  "reader-stage-6-political-history": {
    "src/routes/districts.index.tsx": {
      "old": "06dd7897a637d03f4c1361c91542ef6d650ef59c",
      "post": "8b19004c45f6c6d5be13d9580bb2eb1811dfcad4",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/issues/texas-policy-handbook.tsx": {
      "old": "2f2111ec223b02d6d5a2bb11128b94360f05b74a",
      "post": "73d19e211532aaa3d792e8dd19fc7f755dcb86da",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/issues/texas-government-accountability-handbook.tsx": {
      "old": "a586e16975f97dc9be14dd0853fb5bd35eb4a1a0",
      "post": "2a820ed4dd51f42af8df27c2f43168a6597d46e0",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/issues/texas-local-government-handbook.tsx": {
      "old": "d844609d989f52f45a37d79a15143976433fd7f9",
      "post": "9ad15f8c1ec58acdd4971cb77b67b3c5bdbe8ae1",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/tools/texas-spending-growth-cap.tsx": {
      "old": "bf66ddf0f9f68423a2cfaa34e10b3b6b07be435f",
      "post": "1932faa7f2c8a3d1762973ad08dcf0d4f6ad8396",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/tools/texas-tax-structure-comparison.tsx": {
      "old": "6b9d5301dc6d6c87a8c0314f4f1c4fb1de22ebb8",
      "post": "831b8126ce3cd27ad9b36b2a5a5ad7f0fb939e0b",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/tools/texas-rainy-day-fund.tsx": {
      "old": "74422096b8ae57ddf52bc3ff09e33ab6553a42d6",
      "post": "25b795bc0956536a5549c8b084a66fd82179f633",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/tools/texas-budget-headroom.tsx": {
      "old": "14afe3c85db5e3348244289bfa7edd1f3083d07a",
      "post": "167ffb0248d9e1d23e0701c3824bb864afbd28f3",
      "status": "M",
      "mode": "100644"
    },
    "src/data/texas-political-history-authority.ts": {
      "old": "9080be31e4f001e69ca3c67cf87755587f2829c5",
      "post": "bd8960ce389091c0611a61c28e0711c0925175fe",
      "status": "M",
      "mode": "100644"
    },
    "src/data/texas-republic-government-authority.ts": {
      "old": "4c3ba321dd0b7e0ccc25383dd71586302c2b531b",
      "post": "e8095b15b38348cd4f0f62d8d31c49db9d303ca6",
      "status": "M",
      "mode": "100644"
    },
    "src/components/political-history-authority-page.tsx": {
      "old": "680139e75e73cc1b9087b157b4b8e17cecf3f565",
      "post": "bd1e0e623daf8d6f07ef4b328c12bc3dc16011e9",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/proactive-reader-discovery-rotation3.test.ts": {
      "old": null,
      "post": "75428b1a1596c7364ec42c829280ff9c7949964e",
      "status": "A",
      "mode": "100644"
    },
    "src/data/texas-civil-war-reconstruction-authority.ts": {
      "old": "2a7bc774e9e5cc8646d47701f1e57c70f41eaf37",
      "post": "02ac2195ee48e4cf192976ec277c38fd60c445c9",
      "status": "M",
      "mode": "100644"
    },
    "src/data/texas-political-eras-authority.ts": {
      "old": "ef0465172b05e9dac0caa8253ce23f0af943a23f",
      "post": "6fbb041f22a89795c2a1e4c39125e5ef516f222e",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/texas-political-reference.tsx": {
      "old": "69d76a9e9dc79c5f917546b873d66e3d2409e333",
      "post": "e0e63c86680511b062aafd24d3dd3f36e1f38143",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-7-tefa": {
    "src/routes/civic-tools.education-freedom-account-guide.tsx": {
      "old": "77843eb98d60bd9287319e8ba1c2dc9a182baadb",
      "post": "4a60baf0553647d175405a7af95b441b948eac3a",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/tefa-year-one-screen.ts": {
      "old": null,
      "post": "e54ee0e41b525a8b45e6e3ad389bb796bf7fbc0f",
      "status": "A",
      "mode": "100644"
    },
    "src/lib/tefa-year-one-screen.test.ts": {
      "old": null,
      "post": "373e17ebe3fda9558cb33f3e822b4cd761ad4b12",
      "status": "A",
      "mode": "100644"
    }
  },
  "reader-stage-8-policy-route-and-facts": {
    "src/routes/policy.advanced-nuclear-energy.tsx": {
      "old": "fdafcc03e81739a1fbd16b66dd5552939f5b0135",
      "post": "1701f1a470537b3a4493b0bdd5c01e5642b4575a",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.agriculture-family-farms.tsx": {
      "old": "166d9f7c34e16bd79c52a9b8fbbf7b3b8a927b5c",
      "post": "d507fec801bef690db905c7dd3c0d9ceb005b302",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.ai-governance.tsx": {
      "old": "516ff1454766020a79708df0e6282c80d32bedfa",
      "post": "356faa1944ebdd63f9b4d3f00c83f2834f6d94e4",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.app-store-parental-controls.tsx": {
      "old": "55477a070dc15905e4280c2dc04ae94501807bd7",
      "post": "d3d38a5573a9728269dd0cef6c9eeee00961b748",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.assisted-suicide.tsx": {
      "old": "40e701c054dda440db5d46d36708dfbb593312a4",
      "post": "964d2f11cdd6ce5a250ee06402fd7caabf3abbec",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.biometric-privacy.tsx": {
      "old": "4b836811debd22f74149cae3b3bfb792f6601e0b",
      "post": "b74d0d9aea449e5a8a89b13b8caa28bacef7428e",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.bitcoin-reserve.tsx": {
      "old": "e6aaa075499b7c97af1bb3a74704611e500b9765",
      "post": "8d3a271d9c473e294f6395885cd949e93e859f0f",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.campus-free-speech.tsx": {
      "old": "87dcd5ba965cc109078604e0fc9a080c8148cd14",
      "post": "0969ed7f1a63adf941aeb48f47a57f2c5dbd700e",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.career-technical-workforce.tsx": {
      "old": "d7384000aff826854e61ca7a2f941de811f2ca9b",
      "post": "befb5512990c90345e17dabb0eba9d4f09fd9e2d",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.central-bank-digital-currency.tsx": {
      "old": "4af82620c7cee09054cb9323c00545492ff6271d",
      "post": "8bcf88d7981b739e7eebe0187f9ef6e7b2e845f7",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.charter-schools.tsx": {
      "old": "85dab2453cbbd0d547023a08b74e2429f6db634d",
      "post": "a5894409d724797c763cc1d5c2ada5d1f7564171",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.china-investment-restrictions.tsx": {
      "old": "982a87f14a4e96cf3d8e4f19e9673b5732e2c7df",
      "post": "55e31cd724fa7c48a24f43b499c0ccf964afc595",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.constitutional-tax-protections.tsx": {
      "old": "f2e5c52bcf123a1fbff7b9badade50f1594505d2",
      "post": "6ba6bf22abb0614d793b5331319b90b0278fe644",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.consumable-hemp-cannabis.tsx": {
      "old": "b346fe84750e96b6f7ed41e197ffb54759455635",
      "post": "5858dc1a09b87753f373250dc4da042e93db1b04",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy-tracker-static-route-binding.test.ts": {
      "old": null,
      "post": "34bf0d2b3ebb1b079d463175cad7247e7453799a",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/policy.consumer-data-privacy.tsx": {
      "old": "a2ab5448d7ce1bb47c017f7675e8cfe978e2cf08",
      "post": "8a013775ad326ec059cf81927f47180a1ba1d2bf",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.critical-minerals-rare-earths.tsx": {
      "old": "93160ed236ae95854d28799f43bbaa2a0e320a2c",
      "post": "1f41e66362305be7b6cbc291f311158b003070e9",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.data-brokers.tsx": {
      "old": "f62523cbd011388870e7dcb8daad090b4d765a25",
      "post": "274de2ddb683477363ab99c752d073375e40ea78",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.data-centers-large-loads.tsx": {
      "old": "5f3f97be36fc27d2369b00416d7b50862220b711",
      "post": "15092416bb859e9b1aa1978ee9be927ea062ec24",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.e-verify-employment.tsx": {
      "old": "6dd87bb3fe7ac54a5dc4c250a7f435d3e9da1339",
      "post": "422628d4a6054369ee9ad46c2bf88b22f9ae3f38",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.election-integrity.tsx": {
      "old": "c9840fa0aee1cbcbfd790d52d70ddae9a466ba8b",
      "post": "aaf842f547df5d3228986d307cb09bc4c98e098e",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.esg-energy-boycotts.tsx": {
      "old": "ab8bd4e8aad4079ad6ab0fa6b40edce7f7bf757e",
      "post": "8d88d3ee88e2b958efe6c833bd30b787ebb02d93",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.faith-based-child-welfare.tsx": {
      "old": "3072964fe11c9f76704cd4f3e606e5db123c8487",
      "post": "8bce7756800abc16e4dbc5b6915a9f8254140999",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.foreign-adversary-property.tsx": {
      "old": "d943f789aa37267da8a8f019ca8ed362ed3d8673",
      "post": "19fe86cedec10a4428f6036bc96b251ca7b23cc1",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.genetic-data-privacy.tsx": {
      "old": "a0aa4789105098c978fd4c15ab4ca2cda2259de0",
      "post": "54c319931d52b479648fdd49c0320b084b7245e4",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.higher-education-dei.tsx": {
      "old": "ce757d4ddb8592136227ca1876975a3ab4abe77d",
      "post": "04ec197ef38c5b2fa301d6dedec946ffa0cad059",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.homeschool-autonomy.tsx": {
      "old": "beef2a76cb74e1347e55c4aeb42ccc74716171dd",
      "post": "59dffeacf8c420d665bfde4042fd28c31927acc7",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.local-preemption-regulatory-consistency.tsx": {
      "old": "038215bdd971ca4fbac9c0f26bed430d8ea3b202",
      "post": "80d01d48aef57166173833dccd7b474a66cbaa06",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.medical-freedom.tsx": {
      "old": "c6681ebda2d70ea161522af202689ff204d5a871",
      "post": "478c9d5abab981f0106a30daa9d1927d68c67b53",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.minor-gender-transition-medical-law.tsx": {
      "old": "974ec14a5e22dfcdd4c27b14ba1f7f61b19b153f",
      "post": "0577b322756b609a0b315208c8458360167beed8",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.occupational-licensing-mobility.tsx": {
      "old": "e5b25679d219e815502c28cdcc2a2601b5d89f8a",
      "post": "f32191a2982949a319226ef88bbcc83631f033f6",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.online-age-verification.tsx": {
      "old": "9edad9fe8505b5614663d56d12f56a06366d329e",
      "post": "fb4b0bfb24c7b07a10a5be5b0adba403d7e09c64",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.parental-rights.tsx": {
      "old": "c110d71cedb1fb0589f6409fffc962ce9888673d",
      "post": "5087fa0c71003c2cce72d710b12ce131a8b3bf82",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.public-sector-labor.tsx": {
      "old": "034837570a29d7055691b830cd63e812fe135443",
      "post": "c0b3b564565e968488506424705bdaa94c1bb4d1",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.regulatory-reform-treo.tsx": {
      "old": "666a31cac5986781a399f44f04604582599ef369",
      "post": "6f0a278d21fef0efe8487173897871efc6afcdbd",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy-tracker-static-route-binding-rotation9.test.ts": {
      "old": null,
      "post": "1d695db96a9b6633a0e15cb089938bc4e527a1d6",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/policy.religious-liberty.tsx": {
      "old": "3e2ddaabb60c11f832de9e46cf8bc20fa37a5974",
      "post": "b439481d346c894ee2c234ac6a631cb4bda6d073",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.right-to-work.tsx": {
      "old": "6c94499d3e07c1bead998f093a3e6e3d80a6dc63",
      "post": "976f7f09acf4c17085e492640f033c243736f480",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.school-library-materials.tsx": {
      "old": "afce25ef15ce2965b5c5f292bdec48849d23ae73",
      "post": "aaf0c659a85df72d44930c27ab8d3c4895f31470",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.school-safety-security.tsx": {
      "old": "c97b53d8c2db397aa243eeae1c54db0fc2c01983",
      "post": "289ba762ff244ccaa5f96f4fa01103fbaf893bb8",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.scope-act-online-minors.tsx": {
      "old": "68e2782ece0e59f65d2348804a07041964a221ce",
      "post": "3cb3f2d21002e46f79d36741d787c032378b9594",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.semiconductor-manufacturing.tsx": {
      "old": "82557f04d8600f7c8572b85524fc1a56d592ea8e",
      "post": "719c3abd7a0e47bc697530918508a4e7cbc67d67",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.state-federal-power.tsx": {
      "old": "011c2375db6848ac05b8b0180e45ee038381813f",
      "post": "ce101408d9f9df13862e00351761fdc4af3fa320",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.tanf-work-participation.tsx": {
      "old": "a53df2cceb75e0a0388f03e48913a740a3cf8872",
      "post": "d336eb2596189be814758401aac0c7665faf03d2",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.texas-cyber-command.tsx": {
      "old": "c8ee734e6bfebbf5f8f4d642b21263240aa9e539",
      "post": "8e2fe020986a8024d6cba9b13868ccb901e0653c",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.violent-offense-bail.tsx": {
      "old": "49c65c8c7f5a4234a06480dba7132ea602605766",
      "post": "84facedbc4fe9f9b417b262d85fa74aed7b95d1d",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy.womens-sports.tsx": {
      "old": "6f12c3e7776f090422c72477f9547891a6dbaf5e",
      "post": "291d3163645df4ceedb2788812a2771ee52b64bb",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/policy-tracker-static-route-binding-rotation10.test.ts": {
      "old": null,
      "post": "0879e073141210c0740f73bcb9c471e3b8c74660",
      "status": "A",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave13-upgrades.ts": {
      "old": "5e463614fe46a0895d1c55352503882b895b8dfd",
      "post": "401b7e015c62fc3ad599272e373c9bca394aa4c7",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave14-upgrades.ts": {
      "old": "99676f6e6b03ea3e7c6c3074569c257f1493a276",
      "post": "8057709a191a1eb18988340ab2241f0180f567b0",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave15-upgrades.ts": {
      "old": "1a264acb0236e674239a9ee179fed3bf14078290",
      "post": "6b0a6faad68c37ab3e530e81e3b7884dac0c1976",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave10-upgrades.ts": {
      "old": "50db7aadc7f3f3dc4ae46fbb093bc0c762ed2b52",
      "post": "69ca22986d44252d3b3e6859e31bf2499a109d54",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave11-upgrades.ts": {
      "old": "524997eff596482a263def42c732210a29618703",
      "post": "4b057ceb9623927803edfa8e321398f2492f9d72",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave8-upgrades.ts": {
      "old": "014eab1cbf70f9ff23b1591b2bc555ee2be22739",
      "post": "7dcb3cb470bf18761a04d66d9d5aba3b952b6ad3",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave4-upgrades.ts": {
      "old": "1ea1f7017daec7f78ade01ee3054f332e10ac073",
      "post": "a5d5f61cff0341af876c657b1a5d0131cdc1e2cd",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave6-upgrades.ts": {
      "old": "a88cc05c8243b73912197f49cb26ba44c712333a",
      "post": "abebc8876a972d57cf9e1872d61bbec919ee30f9",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave5-upgrades.ts": {
      "old": "39cbb815c6c338240596334703a39ca42b8743cf",
      "post": "eedbc3282f88a89ce9ea7655e5bcd47eceff3720",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave7-upgrades.ts": {
      "old": "6b9a733f6c1be69d83698bb233337ce2b8369de2",
      "post": "ddc40493eb02272b796e2915ac9cbdf167e62d45",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave12-upgrades.ts": {
      "old": "443628a4402bb50743b0c27c1e40bd7b12c10057",
      "post": "8cdb5e26b792f4cf27b6ccd9f0c0cf7bec3fc6e7",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-trackers-wave16.ts": {
      "old": "8fb8968bb65a65c696a1158e6368f39ea54bd2e8",
      "post": "43d1ac17f1020f7bc6f50cc893fea972b8736489",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave16-upgrades.ts": {
      "old": "cbd52088c6ba826601e7915fdfccef55e48544c9",
      "post": "d5569e1a2fe0e778a14aa5de8bcacb32b6f67f5e",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave3-upgrades.ts": {
      "old": "98c5a63008c1aff624c4e375afddbb080f576f98",
      "post": "580df969ddd1f211acb4e0f3528ce9522f05ecea",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave18-upgrades.ts": {
      "old": "d6df317cb416ec2a1094eac402ba95b18bc12789",
      "post": "8f00d68d377019e063d8b0e69cb7c0966928ef07",
      "status": "M",
      "mode": "100644"
    },
    "src/data/policy-tracker-wave20-upgrades.ts": {
      "old": "c16d3bd30cdf1792ee3cf207860daf142f0996c1",
      "post": "74896d070cac0bea2425dcc7de0aae64a0d9611d",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-9-data-eight": {
    "src/data/texas-data-catalog.ts": {
      "old": "b749985b1ce915c92b43680d51ba6b448f42a711",
      "post": "ececee8b54af65d0190ef6ec112880cedfb619ea",
      "status": "M",
      "mode": "100644"
    },
    "src/data/accountability-data-catalog.ts": {
      "old": "e04b103fa73855c78c8a6f2d79b0d6de04d27030",
      "post": "35e18afe0383b48b8f13ecadd795201493d33987",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/data-detail-indexability.ts": {
      "old": "e6c54b6ad4a48cc11f2015f44f1acd44aa638f1c",
      "post": "cb743d1a018e87d16b67305fd3017db13a392f9f",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/data.index.tsx": {
      "old": "2199d714f6535afa3bb53536af218b8e3526f42e",
      "post": "92344b5f88a2683e8be506ba360bb17c1b2f0834",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/texas-data-head.ts": {
      "old": "3161f8f4b58eda7ca0bd523faccb078c04b66b41",
      "post": "9125d950d10e5b59cacd0df332cb7781b3e23402",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/data-tax-contracts-editorial-hold.test.ts": {
      "old": null,
      "post": "32883cd46dd5a1e7aec816e2dedd62fc47c53226",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/data-energy-water-editorial-hold.test.ts": {
      "old": null,
      "post": "904093010518f84fef950984e61f9d4939a48247",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/data-rules-elections-editorial-hold.test.ts": {
      "old": null,
      "post": "d21b553f54698d995aea8925754cedc8befbbb79",
      "status": "A",
      "mode": "100644"
    }
  },
  "reader-stage-10-finite-guide-metadata": {
    "src/components/cornerstone-guide-page.tsx": {
      "old": "81523560412a2b27c27ae63cbafff543c11496e0",
      "post": "862cec1aa9bc0a0ea4699a03b4d3e15dea04d5c4",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/dynamic-source-reader-rotation14.test.ts": {
      "old": null,
      "post": "06a6ce305af93f53d97d33d281d1bf3e45f2533d",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation15.test.ts": {
      "old": null,
      "post": "6af1008a758b1e12d69714c3eecb8cf88f24a165",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation16.test.ts": {
      "old": null,
      "post": "63c958962f0fab79410a3f074700d68795101771",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation17.test.ts": {
      "old": null,
      "post": "470e6e1349239a48109cd5ad3f70bf8b2457925f",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation18.test.ts": {
      "old": null,
      "post": "f4cf695cbc26a62d0dc11c7a0d7140e85e7a9c51",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation19.test.ts": {
      "old": null,
      "post": "0895728c188a1089f2f5cf371d550fdc1b2940bb",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation20.test.ts": {
      "old": null,
      "post": "db79aee6b23ef42a3595159974bf89f2d77f8489",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation21.test.ts": {
      "old": null,
      "post": "71cde90b83cd76de4515280ad83fece5800f566a",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation22.test.ts": {
      "old": null,
      "post": "7daaad6327ec7be6e8a1fda3b267ddd55c2a4f08",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation23.test.ts": {
      "old": null,
      "post": "a5bb9dffb5ba8e780716c21ebdbae57311d5bda2",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation24.test.ts": {
      "old": null,
      "post": "c63f4fe4c4bcc50bdf07223f91eb59c81c61aac1",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation25.test.ts": {
      "old": null,
      "post": "ea2c316a226a1702f7824a93ee09ea305f0eb417",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation26.test.ts": {
      "old": null,
      "post": "86d388371e5650b2f4a8993e9f21b43e5f91c34d",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/dynamic-guide-reader-rotation27.test.ts": {
      "old": null,
      "post": "6542e576246adc07b4e8822078cdc0328d5648e3",
      "status": "A",
      "mode": "100644"
    }
  }
};
const SHA = /^[0-9a-f]{40}$/;
const INT = /^[1-9][0-9]*$/;
export function need(ok, message) { if (!ok) throw new Error(message); }
export function changedIntent(diff) { return diff.some(x => x.path === MARKER || x.previousPath === MARKER); }
export function authorizeReviewedDiff(facts, manifest) {
  if (!changedIntent(facts.diff)) return "ordinary";
  const { sha,parent,diff,pr,tree,current,repository } = facts;
  need(repository===REPO && SHA.test(sha) && sha===current && SHA.test(tree) && SHA.test(parent),"Exact current main required");
  need(manifest&&pr?.number===manifest.reviewedPr && pr.merged===true && pr.repository===REPO && pr.base==="main" && pr.mergeSha===sha &&
    pr.baseSha===parent && pr.headTree===tree && pr.checkedHead===pr.headSha && pr.checkSuccess===true,"Exact merged, checked PR tree required");
  return authorizeExactScope(parent,diff,manifest);
}
function authorizeExactScope(parent,diff,manifest) {
  need(manifest && Object.keys(manifest).sort().join(",")==="files,intent,parent,reviewedPr,schema" && manifest.schema===1 &&
    manifest.parent===parent && Number.isSafeInteger(manifest.reviewedPr) && manifest.reviewedPr>0 && Array.isArray(manifest.files) && manifest.files.length>0,
    "Invalid explicit release manifest");
  const bootstrap=manifest.intent==="one-shot-bootstrap", scope=bootstrap?BOOTSTRAP_PATHS:READER_SCOPES[manifest.intent];
  need(scope && (bootstrap?parent===BOOTSTRAP_PARENT:parent!==BOOTSTRAP_PARENT) &&
    diff.length===Object.keys(scope).length+(bootstrap?0:1) && manifest.files.length===diff.length-1,"Unreviewed release intention or scope");
  const seen=new Set();
  for(const row of diff) {
    if(row.path===MARKER&&!bootstrap) {
      need(!seen.has(row.path)&&!row.previousPath&&row.status==="M"&&SHA.test(row.old??"")&&row.mode==="100644"&&SHA.test(row.post??""),"Invalid reader intent transition");
      seen.add(row.path);continue;
    }
    const proof=scope[row.path];
    need(proof&&!seen.has(row.path)&&!row.previousPath&&row.status===proof.status&&row.old===proof.old&&row.mode===proof.mode&&
      SHA.test(row.post??"")&&(bootstrap||row.post===proof.post),"Unexpected exact reviewed diff");
    seen.add(row.path);
    if(row.path!==MARKER) {
      const matches=manifest.files.filter(x=>x.path===row.path);
      need(matches.length===1&&["path","old","post","mode","status"].every(key=>matches[0][key]===row[key]),"Reviewed blob mismatch");
    }
  }
  return "read-only";
}
export function authorizeMode(facts, manifest) {
  const mode=authorizeReviewedDiff(facts,manifest);
  if(mode==="ordinary")return mode;
  const v=facts.verification;
  need(v?.sameRepo===true&&v.branch==="main"&&v.success===true&&v.attempt===1&&facts.noOlderRelease===true&&
    ["push","workflow_dispatch"].includes(v.event)&&v.sha===facts.sha,"Exact protected current main verification required");
  return mode;
}
export function authorizeEditorial(facts,manifest,event) {
  const mode=authorizeReviewedDiff(facts,manifest);
  if(mode==="ordinary")return mode;
  need(event?.name==="push"&&event.attempt==="1"&&event.ref==="refs/heads/main"&&event.repository===REPO&&event.after===facts.sha,
    "Exact authenticated marked push required to skip editorial mutation");
  return mode;
}
const run=(command,args)=>execFileSync(command,args,{encoding:"utf8",timeout:35000,maxBuffer:4000000,env:{...process.env,GH_PAGER:"cat",NO_COLOR:"1"}});
const git=(...args)=>run("git",args).trim();
const api=path=>JSON.parse(run("gh",["api","repos/"+REPO+"/"+path]));
export const currentMain=()=>api("git/ref/heads/main").object.sha;
const rawDiff=(parent,sha)=>{
  const raw=run("git",["diff-tree","--no-commit-id","-r","--raw","--no-renames","-z",parent,sha]).split("\0"),diff=[];
  for(let i=0;i<raw.length-1;i+=2){
    const m=/^:(\d{6}) (\d{6}) ([0-9a-f]{40}) ([0-9a-f]{40}) ([A-Z])$/.exec(raw[i]);
    need(m&&raw[i+1],"Malformed exact git diff");
    diff.push({path:raw[i+1],old:m[5]==="A"?null:m[3],post:m[5]==="D"?null:m[4],status:m[5],mode:m[2]});
  }
  return diff;
};
const baseFacts=sha=>{
  need(SHA.test(sha)&&git("rev-parse","HEAD")===sha,"Checked-out source is not exact");
  const parents=git("rev-list","--parents","-n","1",sha).split(" ");
  need(parents.length>=2&&parents[0]===sha&&SHA.test(parents[1]),"Missing exact parent");
  const parent=parents[1],tree=git("rev-parse",sha+"^{tree}");
  const diff=rawDiff(parent,sha);
  if(changedIntent(diff))need(parents.length===2,"Expected exact one-parent read-only squash");
  return {sha,parent,tree,diff};
};
function verifyRun(id,sha) {
  need(INT.test(String(id)),"Missing exact protected verification run");
  const r=api("actions/runs/"+id);
  need(r.id===Number(id)&&r.head_sha===sha&&r.workflow_id===327505496&&r.path===".github/workflows/shared-vitest.yml"&&r.head_repository?.full_name===REPO&&
    r.head_branch==="main"&&r.run_attempt===1&&r.status==="completed"&&r.conclusion==="success"&&["push","workflow_dispatch"].includes(r.event),"Unverified exact upstream source");
  return {sha,sameRepo:true,branch:"main",success:true,attempt:1,event:r.event};
}
function reviewedPR(sha,parent,tree,manifest) {
  const links=api("commits/"+sha+"/pulls?per_page=100");
  need(Array.isArray(links)&&links.filter(x=>x.number===manifest.reviewedPr).length===1,"No exact merged PR association");
  const p=api("pulls/"+manifest.reviewedPr);
  need(p.merged===true&&p.merge_commit_sha===sha&&p.base.ref==="main"&&p.base.sha===parent&&p.head.repo.full_name===REPO,"Wrong exact protected PR");
  const head=api("git/commits/"+p.head.sha);
  need(head.tree.sha===tree,"Merged tree not identical to checked PR head");
  const runs=api("actions/workflows/shared-vitest.yml/runs?head_sha="+p.head.sha+"&event=pull_request&per_page=100");
  const valid=runs.workflow_runs.filter(x=>x.head_sha===p.head.sha&&x.head_repository?.full_name===REPO&&x.conclusion==="success"&&x.status==="completed"&&x.event==="pull_request"&&x.workflow_id===327505496&&x.run_attempt===1);
  need(valid.length>=1,"Exact PR health did not pass");
  return {number:p.number,merged:true,repository:REPO,base:"main",baseSha:parent,mergeSha:sha,headTree:head.tree.sha,headSha:p.head.sha,checkedHead:p.head.sha,checkSuccess:true};
}
const OLD_RELEASE_PATHS=new Set([".github/workflows/deploy-cloudflare-after-verify.yml",".github/workflows/deploy-cloudflare-production.yml",
  ".github/workflows/ensure-cloudflare-production-current.yml",".github/workflows/editorial-acceptance.yml"]);
export function hasOlderReleaseWork(runs,sha) {
  need(Array.isArray(runs),"Incomplete older release inventory");
  return runs.some(r=>{
    const path=String(r.path??"").split("@")[0];
    need(r.head_sha&&SHA.test(r.head_sha)&&path&&r.event,"Unidentified active workflow");
    if(r.head_sha===sha)return false;
    return OLD_RELEASE_PATHS.has(path)||
      ([".github/workflows/live-newsroom-smoke.yml",".github/workflows/research-newsroom-evidence.yml"].includes(path)&&r.event==="workflow_run")||
      (path===".github/workflows/run-daily-news-now.yml"&&r.event==="workflow_dispatch");
  });
}
const ACTIVE_STATES=["queued","in_progress","requested","waiting","pending"];
const RECOVERY_PAGE_SIZE=2, MAX_RECOVERY_TOTAL=20;
const KNOWN_RUN_EVENTS=new Set(["branch_protection_rule","check_run","check_suite","create","delete","deployment","deployment_status","discussion","discussion_comment","fork","gollum","issue_comment","issues","label","merge_group","milestone","page_build","project","project_card","project_column","public","pull_request","pull_request_comment","pull_request_review","pull_request_review_comment","pull_request_target","push","registry_package","release","repository_dispatch","schedule","status","watch","workflow_call","workflow_dispatch","workflow_run"]);
const equalKeys=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function inventoryResponse(data,state,phase,page,onInventory) {
  const total=Number.isSafeInteger(data?.total_count)?data.total_count:null, rows=Array.isArray(data?.workflow_runs)?data.workflow_runs:null;
  if(onInventory)onInventory(state,total,rows?.length??null,phase,page);
  need(total!==null&&total>=0&&total<=100&&rows&&rows.length<=total,"Invalid bounded active workflow inventory");
  return {total,rows};
}
function strictInventoryRow(row,state) {
  need(Number.isSafeInteger(row?.id)&&row.id>0&&Number.isSafeInteger(row.run_attempt)&&row.run_attempt>0&&
    Number.isSafeInteger(row.workflow_id)&&row.workflow_id>0&&row.status===state&&row.repository?.full_name===REPO&&
    typeof row.head_repository?.full_name==="string"&&/^[^/]+\/[^/]+$/.test(row.head_repository.full_name)&&
    typeof row.path==="string"&&/^\.github\/workflows\/[A-Za-z0-9_.-]+\.ya?ml(?:@\S+)?$/.test(row.path)&&
    SHA.test(row.head_sha??"")&&typeof row.head_branch==="string"&&row.head_branch.length>0&&KNOWN_RUN_EVENTS.has(row.event),
    "Unknown or inconsistent active run metadata");
  return [row.id,row.run_attempt,row.workflow_id,row.status,row.repository.full_name,row.head_repository.full_name,row.path,row.head_sha,row.head_branch,row.event];
}
function canonicalInventory(entries) {
  const keys=[],seen=new Set();
  for(const [state,result] of entries)for(const row of result.rows) {
    const key=strictInventoryRow(row,state);
    need(!seen.has(row.id),"Duplicate or changed active run identity");
    seen.add(row.id);keys.push(key);
  }
  return keys.sort((a,b)=>a[0]-b[0]);
}
function inventoryPage(load,state,total,phase,onInventory) {
  need(total>0&&total<=MAX_RECOVERY_TOTAL,"Active pagination recovery exceeds exact bounded scope");
  const rows=[];
  for(let page=1;page<=Math.ceil(total/RECOVERY_PAGE_SIZE);page++) {
    const result=inventoryResponse(load("actions/runs?per_page="+RECOVERY_PAGE_SIZE+"&page="+page+"&status="+state),state,phase,page,onInventory);
    need(result.total===total&&result.rows.length===Math.min(RECOVERY_PAGE_SIZE,total-(page-1)*RECOVERY_PAGE_SIZE),"Incomplete or changing active pagination");
    rows.push(...result.rows);
  }
  canonicalInventory([[state,{total,rows}]]);
  return {total,rows};
}
export function noOlderReleaseWork(sha,load=api,onInventory) {
  const opening=ACTIVE_STATES.map(state=>[state,inventoryResponse(load("actions/runs?per_page=100&status="+state),state,"opening",1,onInventory)]);
  const incomplete=opening.filter(([,r])=>r.total!==r.rows.length);
  if(incomplete.length===0)return !hasOlderReleaseWork(opening.flatMap(([,r])=>r.rows),sha);
  need(incomplete.length===1,"Multiple incomplete active workflow inventories");
  // A single bounded alternate page traversal, not a narrower workflow/event filter.
  // Reconcile every visible initial row and require a complete independent closing snapshot.
  canonicalInventory(opening);
  if(hasOlderReleaseWork(opening.flatMap(([,r])=>r.rows),sha))return false;
  const [target,initial]=incomplete[0];
  const recovered=inventoryPage(load,target,initial.total,"recovery",onInventory);
  const recoveredKeys=canonicalInventory([[target,recovered]]);
  for(const row of initial.rows)need(recoveredKeys.some(key=>equalKeys(key,strictInventoryRow(row,target))),"Initial active run omitted or changed during pagination");
  const complete=opening.map(([state,result])=>[state,state===target?recovered:result]);
  const openingKeys=canonicalInventory(complete);
  if(hasOlderReleaseWork(complete.flatMap(([,r])=>r.rows),sha))return false;
  const closing=ACTIVE_STATES.map(state=>{
    if(state===target)return [state,inventoryPage(load,state,initial.total,"closing",onInventory)];
    const result=inventoryResponse(load("actions/runs?per_page=100&status="+state),state,"closing",1,onInventory);
    need(result.total===result.rows.length,"Incomplete closing active workflow inventory");
    return [state,result];
  });
  need(equalKeys(openingKeys,canonicalInventory(closing)),"Active workflow inventory changed during bounded recovery");
  return !hasOlderReleaseWork(closing.flatMap(([,r])=>r.rows),sha);
}
export function authorizePRPreflight(facts,manifest,inventoryCheck) {
  if(!changedIntent(facts.diff))return "ordinary";
  const {head,base,merge,parents,tree,headTree,current,repository,event,number}=facts;
  need(repository===REPO&&event?.name==="pull_request"&&event.attempt==="1"&&event.ref==="refs/pull/"+number+"/merge"&&
    Number.isSafeInteger(number)&&number>0&&SHA.test(head)&&SHA.test(base)&&SHA.test(merge)&&head!==base&&merge!==head&&merge!==base&&
    Array.isArray(parents)&&parents.length===3&&parents[0]===merge&&parents[1]===base&&parents[2]===head&&
    SHA.test(tree)&&tree===headTree&&current===base&&event.headRepo===REPO&&event.baseRepo===REPO&&event.baseRef==="main"&&event.headSha===head&&event.baseSha===base&&event.number===number,
    "Exact current protected PR merge tree required");
  need(manifest?.reviewedPr===number,"Wrong marked PR identity");
  authorizeExactScope(base,facts.diff,manifest);
  need(inventoryCheck(head)===true,"Older release workflow work remains or inventory unavailable");
  return "read-only-premerge";
}
export function resolvePRPreflight() {
  const e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")),pr=e.pull_request;
  const merge=git("rev-parse","HEAD"),parents=git("rev-list","--parents","-n","1",merge).split(" ");
  need(SHA.test(merge)&&parents.length===3&&parents[0]===merge&&SHA.test(parents[1])&&SHA.test(parents[2]),"Missing exact PR preflight merge parents");
  const diff=rawDiff(parents[1],merge);
  if(!changedIntent(diff))return "ordinary";
  need(merge===process.env.GITHUB_SHA,"Checked-out merge is not exact PR event SHA");
  const facts={head:parents[2],base:parents[1],merge,parents,tree:git("rev-parse",merge+"^{tree}"),
    headTree:git("rev-parse",parents[2]+"^{tree}"),current:currentMain(),repository:process.env.GITHUB_REPOSITORY,number:e.number,diff,
    event:{name:process.env.GITHUB_EVENT_NAME,attempt:process.env.GITHUB_RUN_ATTEMPT,ref:process.env.GITHUB_REF,headRepo:pr?.head?.repo?.full_name,
      baseRepo:pr?.base?.repo?.full_name,baseRef:pr?.base?.ref,headSha:pr?.head?.sha,baseSha:pr?.base?.sha,number:pr?.number}};
  return authorizePRPreflight(facts,manifestOf(),head=>{
    console.log(`Protected PR inventory head=${head} base=${facts.base} number=${facts.number}`);
    return noOlderReleaseWork(head,api,(state,total,returned,phase,page)=>console.log(`Active workflow inventory ${phase} ${state} page=${page}: total=${total} returned=${returned}`));
  });
}
function manifestOf(){return JSON.parse(readFileSync(MARKER,"utf8"));}
function reviewedFacts(facts,manifest){return {...facts,current:currentMain(),repository:REPO,pr:reviewedPR(facts.sha,facts.parent,facts.tree,manifest)};}
export function resolveForDeploy(sha,event,verifyID) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  need(event==="workflow_run","Explicit read-only release requires protected upstream verification");
  const manifest=manifestOf(),verification=verifyRun(verifyID,sha);
  return authorizeMode({...reviewedFacts(facts,manifest),verification,noOlderRelease:noOlderReleaseWork(sha)},manifest);
}
export function resolveIntent(sha){return changedIntent(baseFacts(sha).diff)?"read-only-intent":"ordinary";}
export function resolveEditorial(sha) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  const manifest=manifestOf(),e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  return authorizeEditorial(reviewedFacts(facts,manifest),manifest,{name:process.env.GITHUB_EVENT_NAME,attempt:process.env.GITHUB_RUN_ATTEMPT,
    ref:e.ref,repository:e.repository?.full_name,after:e.after});
}
export function exactDeployRun(run,sha) {
  need(run?.workflow_id===334803970&&run.path===".github/workflows/deploy-cloudflare-after-verify.yml"&&run.head_sha===sha&&run.head_repository?.full_name===REPO&&run.head_branch==="main"&&run.event==="workflow_run"&&run.run_attempt===1&&run.status==="completed"&&run.conclusion==="success","Wrong successful exact ordinary deployment");
}
export function resolveDownstream(sha,runID) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  need(INT.test(String(runID))&&currentMain()===sha,"Stale explicit read-only downstream run");
  const manifest=manifestOf();authorizeReviewedDiff(reviewedFacts(facts,manifest),manifest);
  const run=api("actions/runs/"+runID);exactDeployRun(run,sha);return "read-only";
}
function cli(args){const [action,sha,a,b]=args;let mode;
  if(action==="deploy")mode=resolveForDeploy(sha,a,b);
  else if(action==="intent")mode=resolveIntent(sha);
  else if(action==="downstream")mode=resolveDownstream(sha,a);
  else if(action==="editorial")mode=resolveEditorial(sha);
  else if(action==="pr-preflight")mode=resolvePRPreflight();
  else throw new Error("Unknown release policy command");
  process.stdout.write(mode+"\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{cli(process.argv.slice(2));}catch{console.error("Protected read-only release policy refused");process.exitCode=1;}}

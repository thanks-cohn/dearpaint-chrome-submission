# DearPaint 0.4.3 qualification

**Pass for GitHub release**. Chrome Web Store submission is reserved for the owner.

DearPaint-0.4.3-Chrome-Store.zip
SHA-256 `73b410a82da7c131a5c85731fc6684da1d4ca1970bd842d0bc37884e67c7265b`

## Regression accounting

| Outcome | Cases |
|---|---:|
| Passed | 861 |
| Failed | 0 |
| Skipped by suite | 10 |
| Not applicable to the package | 7 |
| Blocked | 0 |
| Total | 878 |

The original web run completed in 24.4 minutes with 857 passes, 11 failures and 10 skips. The table counts each test once and incorporates four successful retests. The web suite exercises source modules. The installed checks below used the extracted release ZIP. See evidence/regression.tsv for original and final dispositions.

- Text and tool retests passed 65 cases with one existing skip. Native canvas shaping addressed mixed Arabic and Latin on single unstyled runs. Remove and Heal now report deliberate Escape cancellation as a message. Unexpected errors still surface. No test thresholds changed.
- Legacy 4.7.1 JSON migration passed the same web assertion with ordinary browser network access after the offline web harness hit a proxy error. The extracted extension independently passed offline migration and pixel round trips.
- Seven original failures are outside the release surface. They cover AI Remove download (59), image search (390–392), PSD save/load (596) and Help sample loading (590, 650). Both skins exposed 130 shortcut commands and 80 key bindings with no matching excluded commands, menu entries or visible controls. The media definition is hidden and has zero width. The AI method selector is absent. The paid retouch tools use local inpainting. The package omits the PSD module imports and AI runtime. Editor startup and skin switching attempted no external HTTP requests in the offline probe.
- Ten skips are original harness exclusions including native pickers, webcam, URL, media, AI and the effects browser. Installed file import, gallery and clipboard tests provide additional coverage.

## Exact package

Two isolated clean source directories, each with its own locked npm installation, produced the same archive digest. Repackaging under the final asset name produced identical bytes. The 125-file ZIP has one root MV3 manifest. Compared with 0.4.2, only manifest.json and dist/bundle.js differ. All artwork, icon, mascot and font bytes match. The earlier package is preserved.

Offline Chromium passed both skins, drawing, project save/reopen, quota and corrupt data handling, print canvas, toolbar, boundaries at standard and high DPI, cloud drawing, gallery, looks, fonts, clipboard, controls, layers, export and upgrade from 0.3.0. The five 1280×800 screenshots were captured from this ZIP. Lint, 206 entitlement decisions, trusted path checks and mascot tests passed. Webpack reported three size and performance warnings.

## Licensing and security

Production routing is selected at build time. Only baracrmlfizliuujmdez.supabase.co is permitted. The installed purchase control showed DearPaint+ $2.99 and its intercepted request targeted https://baracrmlfizliuujmdez.supabase.co/functions/v1/paintx-licensing. The production Stripe catalog confirmed active DearPaint+ price price_1UrndpIEPFzcNfEOrqMYdELG, USD 299 cents, one-time, with the live webhook enabled. No live payment was initiated.

The bundle contains the verified P-256 production root, a single production price and no sandbox endpoint, test price, sandbox root, embedded environment credential or private signing key detected. Shared protocol code retains test-mode validation patterns. The signed certificate matches the root, issuer and derived leaf key. The package audit checked CSP, permissions, prohibited dynamic execution and remote model dependencies. Developer fixtures are excluded. The production deployment uses the matching contract and a three-slot allocation loop.

The same licensing services were exercised during the campaign with hosted sandbox checkout, cancellation, resumption, one paid event, automatic issuance, first-attempt mail dispatch and owner-confirmed receipt. Two fresh restorations plus the original installation worked offline. A fourth installation was denied. The 0.4.3 development build separately passed simulated signed purchase, cancellation races, restore, expiry, renewal, slot refusal, retouch and batch tests. Duplicate and delayed event behavior was verified with signed fixtures and local PostgreSQL. See the historical 0.4.2 licensing report for the service and hosted test details. Production verification used inspection and intercepted requests.

## Reproduction and owner action

Use Node 24, npm ci and Playwright Chromium. Run DEARPAINT_RELEASE=live node tools/extension.cjs followed by DEARPAINT_RELEASE=live python3 tools/package.py. Compare the ZIP with the attached checksum. Run python3 submission/0.4.3/verify.py from the repository root. Extract the ZIP and run node tests/paintx/production-route.cjs with the extracted directory argument.

Review STORE.md, REVIEWER.md, the public privacy policy and Dashboard declarations. Confirm support details and reviewer access before owner submission. The store review decision remains with Google.

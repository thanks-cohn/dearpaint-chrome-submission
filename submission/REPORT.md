# DearPaint 0.3.0 • Chrome Store qualification

**GO for isolated unpacked testing. Hold submission.** The duplicate manifest is resolved. One existing web assertion failed. Store dashboard checks, real provider behavior and owner approval remain open. No upload or deployment was performed.

## Source and isolation

Remote refs/heads/Icon-Change on https://github.com/thanks-cohn/paintx matched 7a25940db6dc0c9fb538e66d6762dbaeb27a1064 before export and on recheck. A path-filtered snapshot from that commit went into a fresh Git repository. The sole root on main is 52a078b440d76aa6da4e743af89bd78443ea3288. Chrome-Manifest-Fix contains source repair 670614935271fdaa21acf6c7bf03725d78ba753b. The subsequent delivery commit only adds this report, the three inventories, the Store ZIP and its checksum under submission/. These are local references pending private GitHub access.

- included.tsv lists all 509 baseline inputs and SHA-256 digests, including artwork, extension, editor, runtime configuration, dependency lock, build tools, notices and relevant tests.
- excluded.tsv accounts for the remaining 213 paths of 722. No inherited commits, tags, previous packages, service code or deployment workflows. Some upstream commands require omitted backend or historical inputs. Use the commands below for this product.
- comparison.tsv maps every original ZIP entry to the repaired entry with both hashes.

The comparison reference was submission/0.3.0/Icon-Change/DearPaint-Icon-Change.zip in the pinned source. Before making repairs the independent main build reproduced it byte for byte. Both SHA-256 values were 6224897a6fb030e772f8f54d436a6042ec387475c8a32b9495686630026f09d7.

## Change ledger

- tools/mascots.cjs writes mascot-catalog.json in the generated mascots directory.
- extension/skins.js loads that new relative URL.
- tests/paintx/skins.cjs exercises the new URL.
- tools/package.py rejects extra manifest basenames including case variants and backslashes, and checks the catalog and its referenced artwork. Reintroducing mascots/manifest.json into a disposable build caused the expected rejection.

Each ZIP has 123 entries. 121 paths and contents match exactly. The generated mascots/manifest.json became mascots/mascot-catalog.json with identical bytes. The sole other change was the corresponding URL literal in skins.js. No stale URL remained. The root manifest SHA-256 stayed 578486c4517d88288818049404c012f8443bd8f10b6deceb9caaedbec98bd971. No icon, artwork, endpoint, permission, licensing code, storage or signing change.

## Reproduction

Two independent local clones of the repair commit, each with a fresh dependency installation, produced identical archives with SHA-256 44c263efc3cb62162a3ab3f4fc6128e4c56fe692879c9798f9a07b5de266f5db. Linux, Node 24.22.3, npm 11.19.1 and Python 3.12.14. Run from a clean Chrome-Manifest-Fix checkout. The live setting selects production configuration locally.

```sh
npm ci --no-audit --no-fund
npm run lint
DEARPAINT_RELEASE=live node tools/extension.cjs
DEARPAINT_RELEASE=live python3 tools/package.py
sha256sum DearPaint-production.zip
cmp DearPaint-production.zip submission/DearPaint-0.3.0-Chrome-Store.zip
```

To test, verify the checksum and extract the Store ZIP to a new folder. In a separate Chrome profile open chrome://extensions, enable Developer mode and choose Load unpacked on the folder containing manifest.json. Open DearPaint, try both skins and cycle mascots. Draw on two layers, undo and redo, save and reopen, export PNG and restart Chrome. Avoid purchases or real recovery codes. Remove the unpacked copy to roll back. For the prior build use a separate clean checkout of main and the same build commands through sha256sum. Unpacked IDs depend on the local path. Retain the existing Store listing for published identity.

## Evidence and boundaries

- Lint passed. Production npm audit reported zero known vulnerabilities. Packaging validated 123 entries and 37 production dependency records. Three webpack performance warnings remained.
- Entitlements passed 106 free/unlocked decisions, dispatch and deterministic fill. Mascot and trust-path unit suites passed.
- Chrome for Testing 159.0.8154.6 loaded extracted release files. FREE, CLIPBOARD, CONTROLS, LAYERS and skins passed with licensing network access blocked. Coverage included drawing, selections, crop, text, fills, layer duplication/deletion, history branching, undo/redo, clipboard, project save/reopen, independent tabs, JPEG/WebP import and PNG export across tested viewport sizes.
- Both Screen Glow and Floppy Days passed switching and preference tests. In a separate controlled comparison, all ten mascot canvases in each skin matched baseline pixels with deterministic selection. All four PNG icons decoded with transparency at 16, 32, 48 and 128 px. This was not a manual visual review of every screen.
- install.cjs FAILED waiting 30 seconds for #plus on the external homepage. The page links to /plus and uses a vertical bar in the title where the test expects a dash. Separate fresh-profile and restart checks passed with one welcome page per installation. Replacing baseline files at the same unpacked path preserved ID, skin and offline startup. Store-delivered upgrades and native toolbar clicks remain unverified.
- Separate disposable sandbox build with temporary test trust and simulated signed responses passed enrollment, quote, purchase initiation, resume, cancellation, recovery claim and offline premium reload. UNLIMITED, COMPOSITE and RETOUCH passed using copies of that test profile with a fixture welcome tab. Coverage included masks, grouping, recipes, batch operations, JPEG and WebP downloads, adjustment layers, effects, composite PNG, heal and clone. No test keys or overrides entered the release. These were client simulations. Actual checkout, payments, webhooks, email delivery, provider authentication, production signing and real recovery were not tested.
- Historical comparisons requiring excluded inputs, full upstream application suites, benchmarks and external sandbox scripts were outside this run. The additional comparison and licensing harnesses were temporary. No production service was changed.

## Store audit

Checked against the official [package preparation](https://developer.chrome.com/docs/webstore/prepare), [manifest](https://developer.chrome.com/docs/extensions/reference/manifest), [version](https://developer.chrome.com/docs/extensions/reference/manifest/version), [icons](https://developer.chrome.com/docs/extensions/reference/manifest/icons), [remote code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code), [policies](https://developer.chrome.com/docs/webstore/program-policies/policies), [privacy disclosures](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) and [publication guidance](https://developer.chrome.com/docs/webstore/publish).

- ZIP integrity, unique case-insensitive paths, safe relative names and exactly one root manifest passed. MV3, version 0.3.0, name and description lengths, icon paths and service worker checked. Size is well below the upload limit. MIT, font, dependency and bundle notices are present. Confirm rights for listing artwork and third-party materials.
- Single purpose is local image editing. No general permissions or content scripts. Sole HTTPS host is the existing Supabase licensing project. Justify this access for optional licensing. CSP restricts scripts to self and disables objects. Build audits found no flagged dynamic execution or WebAssembly. No additional package blocker identified by these checks. Static screening cannot establish Google acceptance.
- Homepage, Plus, privacy, terms, support and reviewer pages responded to read-only checks. Reconcile the homepage test with the current site before marking the suite green. Verify public statements and dashboard disclosures cover installation identifiers, recovery and purchase data, third-party processors, retention and deletion. Confirm the local-editing claim, paid-feature disclosure, pricing and support details.
- Before submission verify publisher account and two-step verification, item identity, acceptable version relative to prior uploads, category, language, distribution, listing screenshots and promotional graphics, accurate privacy policy link, permission rationale, remote-code declaration and reviewer instructions. The public reviewer guide expects a private recovery code. Verify a working review path without payment through the dashboard. No credentials are included. No Store dashboard state or Google review result was verified.

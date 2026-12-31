# Reproduce 0.4.2

From a fresh clone of Drawing-Expansion, use ENVIRONMENT.md. Packaging input was 837cd43. Subsequent changes to tests, lint configuration, documentation and submission files do not enter the bundle. Do not run the sandbox in a production checkout. Keep the default production release variable unset in the shell. Run each block from the repository root and choose unused temporary folders.

## Build and inspect

Repeat the first block independently in two clean clones, then compare the ZIPs with cmp. A fixed zip timestamp, sorted paths and matching zlib matter for byte reproduction.

    npm ci
    DEARPAINT_RELEASE=live node tools/extension.cjs
    DEARPAINT_RELEASE=live python3 tools/package.py
    cmp DearPaint-production.zip submission/0.4.2/DearPaint-0.4.2-Drawing-Expansion.zip
    python3 submission/0.4.2/verify.py | diff -u submission/0.4.2/inventory.tsv -
    (cd submission/0.4.2 && sha256sum -c *.sha256)

## Source verification

    npm run lint
    npm run build
    node tests/paintx/entitlements.mjs
    node tests/paintx/mascots.cjs
    node tests/paintx/trust-path.mjs
    node docs/drawing/matrix.mjs | diff -u docs/drawing/matrix.tsv -
    npx playwright install chromium
    node tests/paintx/drawing-render.cjs
    export EXE=$(node -p "require('playwright').chromium.executablePath()")
    npx playwright test -c docs/drawing/stabilization.cjs --workers=2 --trace off $(ls tests/smoke/*.spec.js | grep -Ev '/(ai|media|psd|embed)\.spec')

Run one web server per checkout. Only the development web bundle uses the full upstream module set. The release pipeline excludes the external AI runtime, PSD loaders and AVIF worker. Media search and page embedding are outside this editor. Sample migration and sprite tests are supplementary source checks. The selection harness deliberately skips the effects browser because it launches a list. The installed gallery test exercises the list and search.

## Extracted extension

    export LIVE=$(mktemp -d) OLD=$(mktemp -d) SHOTS=$(mktemp -d)
    unzip -q submission/0.4.2/*.zip -d "$LIVE"
    unzip -q submission/DearPaint-0.3.0-Chrome-Store.zip -d "$OLD"
    node tests/paintx/drawing.cjs "$LIVE" drawing-project drawing-free drawing-cloud drawing-boundaries drawing-toolbar drawing-looks drawing-gallery drawing-font drawing-store
    HIDPI=1 node tests/paintx/drawing.cjs "$LIVE" drawing-boundaries
    node tests/paintx/drawing-upgrade.cjs "$OLD" "$LIVE"
    DP_PROFILE=$(mktemp -d) node tests/paintx/skins.cjs "$LIVE"
    node tests/paintx/extension.cjs "$LIVE"
    for mode in CLIPBOARD CONTROLS LAYERS; do env "$mode=1" node tests/paintx/extension.cjs "$LIVE" || exit 1; done

Tests use fresh profiles. External DNS is blocked for these launches. The editor harness substitutes a local welcome response. Never visit checkout manually from the production candidate during testing.

## Disposable signed simulation

Keep LIVE pointing to the extracted candidate. Switch to a separate fresh disposable clone with no local changes or credentials. Run sequentially since each harness rebuilds build/fast with a new ephemeral public root. Discard the clone after testing. Never upload build/fast or issue real codes.

    npm ci
    touch .temporary-drawing-test
    node tests/paintx/drawing-checkout.mjs
    DP_FREE_REOPEN="$LIVE" PLUS=1 node tests/paintx/drawing.cjs build/fast drawing-looks drawing-reuse drawing-effects drawing-gallery drawing-boundaries composite retouch unlimited
    EXPIRED=1 node tests/paintx/drawing.cjs build/fast drawing-gallery drawing-looks
    PLUS=1 NO_GL=1 node tests/paintx/drawing.cjs build/fast drawing-gallery

The checkout harness verifies signed installation requests, issues installation-bound replies and leases, captures the requested redirect and opens a blank tab. It uses a simulated two-slot policy and advances the test clock for renewal and expiry. The other signed tests provision leases directly. None require access to Stripe, hosted sandbox infrastructure or a mailbox.

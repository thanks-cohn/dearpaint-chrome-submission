# DearPaint 0.4.0 • Drawing Expansion

**Owner evaluation only.** The tested mouse workflows passed on the packaged MV3 build. The full requested scope remains partial. No merge, Store changes, submission, deployment, live purchase, recovery email or production configuration changes.

## Artifact and rollback

Drawing-Expansion, clean build input b3c4ead, artifact commit e8a0f06. Look in submission/0.4.0 for the archive, checksum and inventory comparing every path with 0.3.0.

    6d2fb6e74b0a489a60145c03075b1dddd8caff742ce4bc1d86be95314a66f5ab  DearPaint-0.4.0-Drawing-Expansion.zip

Two independent clean npm ci builds matched byte for byte. ZIP integrity passed, 125 files, one manifest at root. Only version and version_name changed in the manifest. Host permissions, CSP and mascot catalog match. Added line-segment.svg and curve-handles.svg, removed no archive paths. Production trust, integrations and lockfile unchanged. Use a separate Chrome profile. Keep projects backed up before testing. Roll back by using the untouched submission/DearPaint-0.3.0-Chrome-Store.zip with the older project copies. Do not resave new path or grade data through older readers.

## Owner walkthrough

1. Extract the ZIP, open chrome://extensions, enable Developer mode and Load unpacked at the folder containing manifest.json. Disconnect before loading for offline evaluation. Click the DearPaint extension icon.
2. Find Brush (B) beside Pencil (Shift+B). Draw separate closed loops. Pencil should give a single hard pixel at its default width. Choose a new color and Paint Bucket (Shift+G) inside each. Check the background, undo and redo. Try Eyedropper (I), Eraser (E) and Shapes (U).
3. Drag Line (Shift+L), use Path → Bend line, pull both handles and add nodes. Close the path and fill. Pen/Bézier (P) also starts a new curve. Try locked outlines above a blank color layer using Visible sampling. If the drawing has an intentional gap, compare gap closing at zero and one.
4. Save an editable project, reopen, change a handle and export PNG. Switch skin and repeat. Select art, text or a photo, choose Try Plus and a thumbnail. Compare and press Escape. Export should remain unchanged. Avoid checkout in this production-profile build.

## Evidence

See evidence/ for 20 screenshots and test logs. White, Neon and Warm pairs show actual before and split previews from drawn art, editable text and a generated raster fixture. One action opens Try Plus, a second chooses a specific look. Compare takes another click and Escape dismisses in one. The tests exercised controls directly. Human discoverability remains unmeasured.

- Production ZIP, unpacked in fresh offline Chromium profiles, no license. drawing-toolbar checked visible unobstructed icons, tooltips, shortcut and click activation in both skins at three widths down to 533 CSS pixels. Pencil and Brush stroke widths, history, downloaded project, reload and full 800×600 PNG passed.
- drawing-free, drawing-cloud and drawing-boundaries passed both skins. Editable line conversion, control points after reload, closed path, path selection, locked ink with color below, clipped shading, eye movement, revised handle, project pixels, brush, soft brush and pencil. Reference and visible sampling, split vector boundary, one pixel gap off/on, active selection, offset scaled rotated destination, locked and hidden targets, source bytes and history. Repeated boundaries at 200% editor zoom and device scale 2. Fill mask safety ceiling is 32 million pixels.
- drawing-font, drawing-gallery, drawing-looks, existing editor, clipboard, controls and layers passed. Local font file remains user supplied, only its family name persists. 1920×1080 turns, PNG, JPEG, WebP and project checks in logs. Same unpacked identity upgrade preserved a 0.3.0 project's pixels and skin. Mascot, path and 206 entitlement decisions passed.
- Separate offline sandbox extension with ephemeral signed installation-bound leases. No production signing credentials. All 20 Finish operations listed in matrix.tsv passed on a 240×180 fixture through guarded module calls, dialog cancellation, two applications with full-resolution PNG canvas changes and undo to identical original each time. These are newly accessible operations from existing source. No preset, tier change, pre-existing Plus command or renamed tool counted. Search and Oil gallery route tested separately. No-WebGL Swirl preserved the original. Expired access denied application.
- Signed Plus passed sticker, neon and grade apply, undo/redo and project reload in both skins. Revised reopened grade, copied and cleared lettering and loaded a saved style in another project. Existing composite, retouch and batch tests passed including five adjustments, masks, heal/remove/clone, recipe validation, duplicate names, cancellation, partial failure and 1/10/100 inputs. 100 small fixture files took 1.88 seconds in this run. Existing healing, adjustment layers, style engines and batch are enhancements or retained features.
- Lint and webpack build passed with three webpack performance warnings. Web regression subset during development, 233 passed, one selection browser case skipped, three failed. Unmodified baseline reproduced brush.spec.js:385 opacity 99 versus >100, style.spec.js:171 circle error 73.97485 versus <38 and style.spec.js:215 CPU/WebGL difference 45 versus <30. Assertions retained. These affect precision claims. No claim of identical rendering on every GPU.

## Scope and outstanding checks

Use baseline.tsv, matrix.tsv and AUDIT.md together. Registry evidence alone proves an access decision. Rows without a named installed test do not establish individual UI usability. The ledger covers discovered operation IDs. Proposed capabilities without IDs are grouped below. No exhaustive per-candidate qualification.

| Area | Delivered or retained | Limits and deferred items |
| --- | --- | --- |
| Free paths and ink | Editable connected cubic segments, smoothing, close/reopen, stroke/fill, document sampling and underpainting | Last-node removal, no arbitrary internal-node deletion. Full dash, snap, angle, mask, halo and cap/join combinations not independently validated |
| Free selection and drawing | Lasso, wand, clone, groups, masks, alignment, basic outline and shadow free. Shape children and drawing tools in matrix. Horizontal/vertical mirrors | No hardware stylus or touch pass. Dedicated airbrush, tracing, stabilization, pressure, palette and perspective features not individually qualified. Narrower mobile layout untested |
| Free editing | Local text, layers, color, layout, guides, standard files and editing commands | No exhaustive autosave, print, recovery, multi-selection or every shape variant test. Native BMP and AVIF rejected on test Chromium. PSD and AVIF worker excluded |
| Plus finishes | Border, shadow, title stacks, local comparison, editable photo grade, batch v2, radial patterns and searchable effects | One saved look slot. No automatic sheet packing or transparent padding, dedicated panel shortcuts, general saved effect stack library or full illustrator preset library. Leave edge room for shadows |
| Other candidates | Existing repair and color tools retained | No new mesh warp, perspective correction, channel mixer, selective color, LUT, path boolean, mesh gradient, type-on-path, asset packs, custom brush imports, workspace automation, animation, sprite sheets, layered PSD or qualified GIF/TIFF workflow. Unverified filters including scribble and vintage excluded from counts |

Still unverified are hardware GPU context loss, forced low memory, full-size preview parity, all legacy paid files after expiry, checkout/restore callbacks during preview and human testing with real photos. Signed fixture tests do not establish live settlement. No release recommendation until the remaining acceptance risks are reviewed. Study pending, zero participants. Run node docs/drawing/study.mjs locally with five consenting first-time users. No telemetry. Aim for four of five completing the free task and recognizing the price unaided, then revise and retest missed targets.

Website, reviewer and Store copy remain untouched. Describe Pencil, Pen, selection and basic styles as free. Show Try Plus with $2.99 one-time purchase and restoration. Avoid unsupported formats, sheet printing or conversion claims.

## Reproduce from a clean checkout

Use Node 24.22.3, npm 11.19.1, Python 3, Chromium for Playwright and Linux. Repeat in another clean directory and compare the ZIPs.

    npm ci
    npm run lint
    npm run build
    node tests/paintx/entitlements.mjs
    DEARPAINT_RELEASE=live node tools/extension.cjs
    DEARPAINT_RELEASE=live python3 tools/package.py
    sha256sum DearPaint-production.zip
    unzip -q DearPaint-production.zip -d /tmp/dp-eval
    npx playwright install chromium
    node tests/paintx/drawing.cjs /tmp/dp-eval drawing-toolbar drawing-free drawing-boundaries drawing-cloud drawing-looks drawing-gallery drawing-font
    HIDPI=1 node tests/paintx/drawing.cjs /tmp/dp-eval drawing-boundaries
    node docs/drawing/matrix.mjs > /tmp/matrix.tsv

In a separate disposable clean clone after npm ci, leave DEARPAINT_RELEASE unset. Never distribute the fixture build.

    touch .temporary-drawing-test
    PLUS=1 node tests/paintx/drawing.cjs build/fast drawing-effects drawing-looks drawing-reuse drawing-gallery drawing-boundaries composite retouch unlimited
    EXPIRED=1 node tests/paintx/drawing.cjs build/fast drawing-gallery drawing-looks
    PLUS=1 NO_GL=1 node tests/paintx/drawing.cjs build/fast drawing-gallery

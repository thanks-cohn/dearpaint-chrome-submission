# DearPaint first release — Drawing Expansion

## Codex implementation request

Work on Drawing-Expansion in thanks-cohn/dearpaint-chrome-submission. The starting product is Chrome-Manifest-Fix at 8f4397f338735bf01cdee1b25a709168029bd645. Preserve that branch, main, paintx, the Store draft and the repaired fallback ZIP. Commit and push work only on the expansion branch. No publishing, deployment, live transactions, emails or production changes.

Deliver a complete free drawing workflow with a mouse, stylus or touch. Keep Bézier curves and all essential drawing operations permanently free. Make DearPaint+ a compelling $2.99 one-time purchase through editable effects, professional finishing and time savings. This is a target specification. Verify each capability before claiming it ships.

## 1. Inventory before importing

- Use the existing PaintX-derived miniPaint clone in this branch as the product and exclusive code source for feature extraction. Inspect src/js, configuration, menus, toolbar, shortcuts, actions, renderer, project serialization, tests and bundled dependencies. Use [our PaintX clone at Icon-Change](https://github.com/thanks-cohn/paintx/tree/7a25940db6dc0c9fb538e66d6762dbaeb27a1064/src/js) as the required read-only miniPaint reference. All 296 JS/TS-family files under src/js matched the destination by path and Git blob at audit time. Record the comparison again before porting. Never merge branches or import another engine, upstream distribution, history or unrelated files.
- Start at src/js/unlimited/features.mjs, config.js, config-menu.js, tools/fill.js, tools/shapes/bezier_curve.js, tools/shapes/line.js and their actual dependencies. Trace each operation from UI to execution, including offline access. Bézier already has code and a config entry. Lasso and wand currently belong to paid Cutout. Reproduce failures before changing them.
- Produce a row for every candidate below and every additional user-facing operation found in the clone. Record exact paths, operation IDs, current availability, target edition, dependencies, rights evidence, risk, implementation and test status. Distinguish working, hidden, gated, broken, partial, absent and excluded. Reuse working code, expose hidden features, repair incomplete ones and write original JS/TS for missing behavior. Continue through implementation and qualification.
- Establish build and test baselines. Preserve prior failures separately. Make small reversible commits by workflow. Keep DearPaint branding, both skins, ten mascots, icons, existing project compatibility and compact toolbar. Keep all current free capabilities free and preserve paid functionality for existing owners.

### Audit findings and implementation order

- The reference contains no tools/pen.js or libs/path.js. Build connected paths using the existing editable Bézier and point-shape infrastructure where feasible. Verify the toolbar can actually activate it on a fresh free install. The existing bucket rejects vector targets. Compute a separate boundary mask from rendered outlines and paint on a writable layer beneath them, leaving the original editable.
- The current registry assigns every families entry to unlimited and freeTools covers only tools. Introduce explicit free command IDs as well as free tools. Move lasso, wand, shape children, selection editing, clone, masks, groups, alignment, basic stroke/shadow and other section 3 fundamentals into the intended free routes. Keep a single canonical tier per operation. Split basic and premium style commands where necessary. Do not gate the entire Shapes or Fill menu. Verify old paid projects and guard unknown IDs.
- First prove the free drawing loop. Next ship the three Plus demonstrations in section 5 as complete workflows, then the remaining free requirements and feasible Plus enhancements. Inventory every candidate. Keep unfinished or blocked extras out of sales copy. Preserve existing paid capabilities when moving other tools to Free. A narrower stable release takes priority over a long list of unfinished buttons.

### Non-negotiable Free release tests

Run on a clean installation with no license, no account and the network disabled. Require all cases to pass in both skins. A paywall, upgrade prompt or disabled essential control in these tasks blocks release.

1. Draw a straight line, switch to Curve, drag both handles, edit endpoints, join segments, close and recolor the path. Reopen the project and move a handle again. Verify independent stroke and fill, undo and redo.
2. Draw a closed loop with an ordinary brush on a transparent layer. Click inside with the bucket. Verify interior color, untouched exterior and preserved black ink. Repeat with the pencil and a soft antialiased brush. No tracing, manual selection, merging or conversion required.
3. Draw a face with separate enclosed eyes and a mouth. Lock the ink, add a blank color layer below it and fill one eye. Verify the other eye and background remain unchanged, the locked layer is byte-identical and undo removes only that fill. Repeat with visible boundaries split across layers, including an editable curve. Test a one-pixel gap with closing off and on. Inspect for white fringes over dark and light backgrounds.
4. Save, reopen and export full-size artwork without a watermark or payment. Add independent expected-Free assertions to tests/paintx/entitlements.mjs. Deriving expected results solely from the registry would let an accidental paywall pass. Verify real packaged interactions too.

## 2. Licensing and architecture

Use only JavaScript or TypeScript for new functionality, browser-native APIs including Canvas, SVG, local storage and workers, and existing approved rendering infrastructure. Keep processing local and usable offline. No new native binaries, WASM, AI models, remote executable code, paid APIs, backend services, tracking or expanded permissions. Keep UI changes minimal and use existing components. Do not introduce a TS toolchain solely for this task.

Prefer original code and existing permissively licensed components. Audit code, transitive dependencies, workers, fonts, textures, brushes, icons and presets separately. Retain MIT-LICENSE.txt and all required notices. Record source, version, license and obligations. Exclude proprietary, royalty-bearing, noncommercial, copyleft, unlicensed or unclear additions. If rights or dependencies are unsuitable, implement independently with browser APIs or document the gap and proceed with unaffected work. No external asset packs or bundled Google Fonts without verified redistribution rights. Offer local font selection and user-loaded font files first. Assess Google Fonts through user-supplied local files without network requests.

## 3. Free drawing requirements for launch

1. Line and Curve modes in one discoverable control. Draw a straight segment, switch to Bézier without losing endpoints, pull the curve directly or drag either handle, constrain angles with Shift, snap, adjust endpoints, straighten again and undo. Support connected Pen paths, adding/removing nodes, smooth and corner points, close/reopen, path to selection, independent stroke and fill toggles, width, opacity, caps, joins, solid, dashed and dotted lines. Keep geometry editable after save and reopen.
2. Fix coloring inside closed hand-painted outlines. Offer active layer, all visible layers and designated reference layer sampling. Compute the region from the sample and write only to the chosen writable layer, including a blank layer beneath locked ink. Handle transparency, transformed layers, masks and selections. Include tolerance, contiguous/global matching, anti-aliasing, optional gap closing and edge expansion with zero defaults. Preserve ink, avoid halos and leaks. Closed vector paths get editable fills. Support raster coloring under vector outlines without flattening. Never silently rasterize or flood an empty destination when using reference boundaries.
3. Distinguish object selection from pixel selection. Provide rectangle, ellipse, freehand and polygon lasso, magic wand, color range, add/subtract/intersect, invert, feather, smooth, expand/contract, move selected pixels, cut/copy/paste, duplicate, delete, transform and deselect. Make locked or hidden targets clear. Allow selecting overlapping objects and moving multiple layers.
4. Brush, airbrush, ink, pencil, pixel brush, eraser, magic eraser, eyedropper, smudge, blur, sharpen, clone, dodge/burn and desaturation. Size, hardness, spacing, opacity, flow, pressure where supported, stabilization, cursor preview, Shift straight strokes, presets, basic brush customization, horizontal/vertical mirror with movable axis and reference tracing.
5. Editable shapes including rounded rectangle, ellipse, triangle, right triangle, diamond, polygon, pentagon, hexagon, star, heart, arrow, callout, moon, drop, cylinder, trapezoid, parallelogram, plus, pie, cog and human. Include constrained proportions, rotation, resize and corner radius where applicable.
6. Linear and radial gradients, swatches, recent colors, custom palettes, foreground/background swap, replace color, color to alpha, pixel grid and nearest-neighbor resizing. Editable text, local fonts, spacing, alignment, simple outline and drop shadow.
7. Layers without artificial limits, groups, lock layer and alpha, opacity, blend modes, masks, clipping, visibility, rename, reorder, align, distribute, duplicate, merge down/selected/visible, flatten and explicit rasterize. Crop, trim, canvas size, scale, rotate, flip, skew, rulers, guides, grid, snapping, basic perspective guides, cursor zoom, spacebar pan, touch navigation, fullscreen, panels, search, shortcuts and history.
8. Brightness, contrast, hue, saturation, grayscale, black and white, invert, sepia, basic blur/sharpen, auto adjustment and auto contrast. Local import, clipboard, print, editable projects, autosave, recovery, quick save/load and full-resolution transparent PNG, JPEG and WebP as applicable. Include BMP and AVIF where natively supported with actual output validation. No watermarks, account requirement for drawing or artificial export caps.

## 4. DearPaint+ expansion

Implement all feasible groups under the same source and licensing limits. Prioritize the first three groups for launch. Give users useful starting presets and live, reversible previews with a clear cancel action.

1. Editable layer and group styles. Advanced shadows, inner shadow, inner/outer glow, bevel, emboss, pillow emboss, stroke placement, color and gradient overlays. Stack, copy, paste, clear and save styles. Build original one-click sticker borders, neon lettering and vintage poster presets. Re-edit the underlying text or artwork without losing styles.
2. Photo repair and composition. Healing and removal brushes, local non-AI inpainting, liquify, bulge/pinch, mesh warp, perspective correction, edge expansion, cloned edges and blurred resized backgrounds. Keep edge extension distinct from object removal. Include before/after comparison.
3. Professional color and effects. Adjustment layers, live histogram, levels, tonal curves, exposure, vibrance, channel mixer, selective color, color balance, gradient maps, local .cube LUTs and reusable filter stacks. Include selection-aware effects and a searchable preview gallery. Inspect every module under modules/effects including photo presets. Cover blueprint, dot screen/halftone, edge detection, emboss, grains, heatmap, hexagonal pixelation, mosaic, oil, pencil sketch, scribble, solarize, swirl, vintage, vignette, denoise, lens/motion/zoom blur, tilt shift and unsharp mask. Use original preset names and recipes where needed.
4. Illustration extras. Radial, multi-axis and kaleidoscope symmetry, advanced perspective snapping, path union/subtraction/intersection, multistop and mesh gradients, curved text and text on paths, custom brush creation and import, original specialty brush packs, stamps, texture and asset libraries.
5. Productivity. Batch resize, convert and export, saved effects and workspaces, reusable actions, palette extraction, color reduction, layer comparisons and multi-size exports. Preserve originals.
6. Motion and formats. Frame duplication, timing, playback, onion skinning, animated GIF, sprite sheet assembly and export, TIFF and layered PSD import/export with explicit fidelity limitations. Verify worker and codec licenses. Never silently flatten unsupported content or mislabel a fallback format.

## 5. Let the artwork sell Plus

Make the first successful drawing free and the first Plus preview compelling. Someone must be able to sketch, bend lines with Bézier handles, fill closed outlines across layers, select, shade, revise, save and export a finished illustration offline without encountering a purchase prompt. Never hold a project or its ordinary export hostage.

### Launch showcase

Give Plus a visible, compact place in the toolbar and offer relevant presets in the layer, text and photo panels. Keep the free controls first. Show actual thumbnails rendered locally from the selected artwork. Prioritize these three demonstrations before adding more filters.

| User goal | Free starting point | Plus result to preview in one click |
| --- | --- | --- |
| Make a sticker | Draw and color a mascot on transparency | Fit a smooth white border and soft shadow to its silhouette. Let the artist tune width and save the style for the next character. |
| Make a poster or thumbnail | Set editable text and arrange layers | Preview neon, vintage print or embossed lettering. Change the words while retaining the look and reuse the style on another layer. |
| Finish a photo | Crop and correct brightness and contrast | Compare the original with an adjustable color grade, film grain and vignette. Save the combination for another photo. |

Provide original presets with useful defaults at different canvas resolutions. Give each result a before/after control, editable settings and a clear reset. Show only working, tested features. Keep the full library, saved custom presets and multi-layer style reuse in Plus. Keep basic outlines and shadows free.

### What makes the one-time purchase useful tomorrow

Sell an outcome people can repeat. Use the existing layer/style.js, libs/distance-field.js, libs/layer-styles.js, adjustment layers and local filter code as starting points. Validate the actual renderer and free fallback on each device. These are proposed workflows, not claims that all the commands already exist.

- **Sticker Sheet.** Combine a silhouette outline, offset shadow and automatic transparent padding into a single preview. Offer white vinyl, dark badge and pastel variants. Detect opaque backgrounds and offer free selection tools to isolate the subject. Keep holes recognizable and avoid clipping shadows at the canvas edge. Let Plus apply a saved look to multiple selected layers and lay them out on a printable sheet with adjustable margins.
- **Poster Lettering.** Offer original neon, vintage ink and dimensional title presets built from editable style stacks. Render the user's actual title in each thumbnail. Keep text editable, scale stroke widths with type size and provide one-click reuse on a second title. Verify a long title, a transparent logo and undo after a multi-layer change.
- **Photo Finish.** Offer warm film, cool contrast and monochrome presets with a strength slider and split view. Preserve the original pixels through adjustment layers. Let Plus save a recipe, apply it to several local photos and export copies with unique filenames. Show progress and cancellation. Do not overwrite originals.
- **Illustrator follow-up.** Preview one hand-drawn stroke repeated around a movable center. Plus adds radial repeats, alternating reflections and reusable pattern presets. Basic horizontal and vertical mirrors remain free. Aim for this as the next paid addition after the three launch workflows.

### Upgrade panel copy and discovery

Use one compact entry labeled “Try Plus” and relevant optional previews. Lead with the result for the current selection. Show the price and included tools together. Example copy for a completed build follows.

> **Turn your drawing into a sticker sheet**
>
> Pick a border, adjust the shadow and arrange your stickers for printing. Save the look for your next drawing.
>
> **Unlock all of DearPaint+ for $2.99 once**
>
> Includes editable lettering and photo presets. No subscription.
>
> [Compare]  [Unlock Plus]  [Restore purchase]  [Back to drawing]

Adapt the first two lines for text and photos. After purchase, return to the exact project and offer Apply. Remove sales prompts for verified owners. Show the full one-time price at any checkout entry. Use existing localized prices if available. Never promise unshipped features, perpetual updates or guaranteed results.

### Validate the offer before claiming success

- With consenting testers, give at least five first-time users the same unprompted task of drawing and coloring a character, then invite them to explore optional finishing tools. Record how many complete the free task, discover Plus, can describe a specific use, understand the one-time price and independently choose a favorite result. Ask “What would you use again?” before asking about willingness to pay. Separate actual purchases from stated interest.
- Treat four of five completing the free task and recognizing the price without help as an initial usability target only. For missed targets, fix the confusing interaction and retest. Compare sticker, lettering and photo demonstrations using the same art and decision criteria. Test for repeat value by applying a saved style to a second project. Report observations and sample size. If no participants are available, deliver a runnable script and mark the study pending. No invented results, live checkout, telemetry or outreach.

### Purchase experience and acceptance

- Mark premium actions with a small Plus badge before interaction. Open previews only on request. Always show a calm exit such as “Back to drawing”. No automatic upsell dialogs, countdowns, recurring nags, watermarks or forced sign-in to try a look.
- Use plain copy such as “Turn your drawing into a sticker. Adjust the border and shadow, then reuse the style on any layer.” Show “Unlock DearPaint+ · $2.99 once”, “No subscription” and “Restore purchase”. Explain that the single purchase includes all available Plus tools. Use the existing checkout and approved terms.
- Preview in a temporary render isolated from document state. Free users can adjust and compare before buying. Applying a new Plus operation requires verified entitlement. Cancel, Escape, checkout failure or offline status must preserve the original, history, selection, autosave and normal export. After successful purchase or restore, retain the preview when the same document and target are still valid and allow explicit Apply with one undo step. Never silently apply a preview.
- Test each showcase on real projects in both skins. Verify that a first-time user can find Plus, see a relevant result in two actions or fewer from a selected layer, understand the one-time price and dismiss it in one action. Confirm an uninterrupted Free workflow, offline previews, authorized application and unchanged exports after dismissal. Record actual before/after screenshots and interaction counts. Use sandbox checkout only. Do not claim conversion rates or add tracking.

## 6. Entitlements and proof

- Update the central operation registry and every related UI, command, shortcut and dispatch guard consistently. Preserve license verification, checkout, activation, recovery, price, endpoints and offline rights. Never bypass paid checks globally. Test free, verified Plus, offline and expired states with fixtures. Projects containing Plus effects must reopen and render faithfully without losing data. Keep ordinary editing and standard export accessible.
- Demonstrate Free from a clean offline install. Draw a cloud with a mouse using lines and Bézier handles, close it, fill beneath locked outlines on another layer, select and move one eye, shade with clipping, revise a curve, undo/redo, save, reopen and export. Repeat with brush outlines, gaps, transparent backgrounds, rotated layers, zoom and active selections. Assert pixels inside and outside boundaries and unchanged ink. Test both skins.
- Demonstrate Plus by turning the same drawing into a bordered sticker, styling editable lettering, copying the look to another layer, retouching a photo and revising a saved color adjustment. Verify preview cancellation, history, persistence and exported pixels. Add automated coverage per delivered group, format round trips and large-document responsiveness checks.
- Run existing build, lint, regression, licensing and browser tests plus the new tests against the packaged extension. Check startup, upgrade from repaired baseline, offline operation, permissions, CSP, local assets and exactly one manifest.json at ZIP root. Preserve mascots/mascot-catalog.json. Build twice cleanly, compare SHA-256 and inventory changes. Keep the old ZIP intact.
- Deliver branch commits, feature matrix, third-party notices, new candidate ZIP and checksum, test evidence, known gaps and a release recommendation. Identify any website, reviewer or Store copy changes separately. Report untested or blocked items plainly. No release recommendation if core free drawing fails, paid access regresses, rights are unresolved for shipped files or saved work is lost. Do not merge, submit or publish.

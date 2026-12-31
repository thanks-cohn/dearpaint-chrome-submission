# DearPaint 0.4.2 licensing qualification

The extension candidate is the Drawing-Expansion ZIP with SHA-256 69417ed9b9f23bf2077d4b3f40fb333987a6b684fa427494c99e789da57f479d.

## Reference and deployments

GitHub spells the PaintX branch Icon-Change. Its tip 7a25940 follows 0ca0dc6 and Final-Branch-Submission 2b096dc. The eight changed paths are four icons and four archived submission assets. Both commits share Supabase tree 66b96185da84d0a5356b79457b32a4ec4f2c9fa5.

Read-only Management API downloads of paintx-licensing v16 in production and v17 in sandbox contained the exact DearPaint premium-contract.mjs and premium-crypto.mjs sources. The production bundle also matched the reference paid, webhook, settle, drain and call function bodies and mail module. The sandbox bundle differed in several implementation bodies. Both include the three-slot allocation loop. This check covers the client contract and selected implementation paths. Production checkout and delivery remain outside the sandbox evidence.

## Hosted sandbox

The installed test build opened Stripe Checkout at USD 2.99. A separate unpaid run resumed the same session after restart, cancelled and retained unsaved artwork. The completed sandbox payment produced one recorded event, a paid order with an issued license, and a sent mail job after one attempt. The owner confirmed inbox arrival.

The original installation and two fresh restorations each unlocked Lasso after offline reload. A fourth profile received the installation-limit response. Read-only SQL confirmed three slots. Restoration used the test installation's code in memory. The two-slot threshold in tests/paintx/drawing-checkout.mjs exercises the refusal UI using a simulated server. The deployed limit is three.

## Isolated server tests

The PaintX licensing, license-mail and sandbox-webhook suites passed. A disposable local PostgreSQL database ran the reference checkout suite with an in-memory Stripe adapter. Duplicate signed deliveries, cancellation races, refund rejection, idempotent retry and slot exhaustion passed. An additional isolated scenario delivered a completed unpaid event and asynchronous failure twice each, rejected early claim, then delivered asynchronous success twice. It produced a single licensed order. Hosted duplicate and delayed deliveries were not induced.

No payment identifiers, recipient addresses, installation secrets or recovery codes are included in this report.

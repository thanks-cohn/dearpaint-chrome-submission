# 0.4.2 environment audit

Use Linux, Node 24.22.3, npm 11.19.1, Python 3 (tested 3.12.14) with zlib, Git, unzip, sha256sum and Playwright Chromium 159.0.8154.6 revision 1255. Install via the committed lockfile. npm reported a deprecated abab and an unapproved protobufjs postinstall. No additional install script approval was needed.

| Class | Variables or inputs | Use |
| --- | --- | --- |
| Mandatory for Store build only | DEARPAINT_RELEASE=live | Set on both build and packaging commands. Unset selects sandbox. Leave PAINTX_FAST unset. |
| Mandatory for this web test recipe | EXE | Playwright chromium.executablePath(), evaluated after npm ci. |
| Optional environment | PATH, HOME, PLAYWRIGHT_BROWSERS_PATH | Normal tool discovery and browser cache. Defaults suffice. |
| Test only | PAINTX_FAST, PLUS, EXPIRED, HIDPI, NO_GL, SHOTS | Disposable unminified sandbox, signed lease modes (choose one), device scale, disable WebGL and screenshot destination. Unset flags to disable. |
| Test only | DP_FREE_REOPEN, DP_PROFILE, CHROMIUM | Separate extracted Free directory, disposable profile or browser executable override. |
| Test only | HTTP_FIXTURE, TOOLBAR, CLIPBOARD, COMPOSITE, CONTROLS, LAYERS, RETOUCH, UNLIMITED | Extension harness modes. TOOLBAR needs a graphical display and Python desktop tooling. |
| Test only | CI, SMOKE_PORT, SMOKE_BROWSER, SMOKE_REUSE, BENCH, BENCH_PORT, BENCH_PREBUILT | Web worker defaults, server and benchmark options. Avoid server reuse across revisions. |
| Optional and potentially sensitive | HTTPS_PROXY | Explicit in the closed sandbox integration harness. Proxy URLs can contain credentials. Unneeded for local simulations. |
| Secret, outside build | Git provider authorization, private signing keys, payment and database credentials, mail service credentials, recovery codes | Use platform Git access for push. No service secrets, .env file, real codes or live requests needed. Never package these. |

Audited environment reads in source, extension, tools, npm scripts, Playwright configurations and test harnesses. Bundled public trust keys, price identifiers and endpoints are committed configuration. Test keys are ephemeral. Private credentials are neither requested nor printed. External mail delivery and provider-side settlement cannot be established from this repository alone.

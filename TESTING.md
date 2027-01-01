# WAS launcher checks

Run node tools/links.mjs before regenerating sw.js. Browser checks also cover legacy aliases, clean paths offline, routing to the original Nawa site, empty future launch targets, history clearing and local vault encryption, lock and unlock. A separate Edge upgrade run served a66f2bf then WAS on one loopback origin. The old tab stayed active. An immediate reopen retained the previous shell. Closing all app tabs and allowing two seconds for activation restored the Arabic preference, Nawa favorite and gaming cart under WAS. This is not an OS installation test or a Cloudflare deployment.

# Verification

From the repository root use Node 24 and a disposable test profile.

```sh
node tests/data_check.js
node tests/access.mjs
node tests/updates.mjs
node tools/build-sw.mjs
git diff --exit-code sw.js
```

Set DATA_RESULTS to an external path to avoid refreshing historical evidence. For browser coverage install playwright-core 1.56.1 in a separate tools directory and set PLAYWRIGHT_PATH to its absolute module path and CHANNEL to msedge. Run `node tests/hub.cjs`. The test serves only the static assets on loopback. GitHub Actions runs the original Python Playwright flows using Chromium.

## Observed on 2026-12-30

- 337 original data checks passed. [CI verification](https://github.com/WAS77WAS/GameZone/actions/runs/52645016751) includes 27 legacy keyboard and validation checks.
- Local Edge tested Arabic and English at 375, 768 and 1366 CSS pixels. Checked project pages and missing project, service views, local link targets, search, mobile filtering, stable and beta selection, cart, theme and preferences after going offline. Browser installability returned no errors in a fresh persistent profile. A local first load measured 189 ms in one run. This is not a production speed measurement.
- Fourteen access checks on SQLite using injected test sessions covered anonymous, expired, user, admin, origin, ticket isolation and logout. No live OAuth exchange or D1 deployment tested.
- All three current Translator assets returned HTTP 206 for a 1024-byte range. Setup resumed from 2,045,953 bytes to 756,242,783 bytes and matched the published SHA256. No binary was executed. Adapter tests exercise simulated idle and restoration contracts only.

Before complete V1 sign-off, install on real desktop and mobile devices, update between versions with an active job and saved data, exercise rollback on failure, test live accounts and quota handling, review every external action with consent and test the remaining full packages.

Test blocked release metadata and a matching simulated asset separately. Verify blocked popup guidance, empty library recovery, version drift and redaction before sharing a support report. Never infer personal sync from service health.

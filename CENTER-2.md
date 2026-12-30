# WAS Center 2.0.0-rc.1

Previous deployed source 2c74b5e. The old v1.0.0 tag belongs to the college store. Keep it intact. The current canonical site is https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/ . The former /GameZone/ site returned 404 during verification. Both paths have the same origin. Do not clear site data.

## Directory and downloads

Home lists Echo first, then Nawa, Lingua, GameZone and Pulse. Future ideas and internal tools live under Projects. Downloads and notices are in Updates. Account, help, installation and achievements remain in Settings. Legacy query URLs remain usable on the canonical host. For example ?project=editor opens the Echo dossier. A missing approved public package produces a status instead of an installer. Lingua offers Setup and discloses the unsigned Windows beta before download. Do not bypass OS protection. Other builds and hashes are in the disclosure.

## Public data contract

Keep js/registry.js as the reviewed allowlist for launch addresses and repository names. Use each project's original id in a public was-project.json at the repository root. See project.schema.json and the example in this directory. Generate links and the shell as documented in PROJECT-REGISTRY.md. Do not register private repositories. The separate template starts private and requires approval for public export.

Use unique event IDs and bilingual text. Events may be release, test, fix, issue, idea, phase or done. Each approved requirement has a stable id, bilingual text, positive weight and state. Implemented, tested and verified states require an HTTPS evidence reference. For example a weight of 3 tested and 1 working gives 75% implementation and testing only when scopeApproved is true. Otherwise both are unknown. Browser-local history records changes in ratios and scope size. Stable and maintenance require all gates in js/pages/standard.js, 100% tested and zero open critical issues. Declared evidence must be independently reviewed. A successful HTTP request is never a quality grade.

## Sync and limitations

Public repository metadata, latest Actions run and eligible releases refresh in the browser at start and at 15 minute intervals while visible. Session throttling limits repeat requests. Projects → Refresh requests a fresh check. Approved manifest events populate the timeline. The latest CI run can be for a different branch and is not proof of deployment. An offline or failed request retains the previous snapshot. The public API can rate-limit readers. This is browser polling, not background webhook delivery. No private sources, personal activity or study material are synchronized. There is no unattended installation of native packages.

History is partial. The center includes previously recorded releases and selected dated or linked evidence. Blank reports and weights remain unknown. A public feed cannot establish private application acceptance. Echo has no authorized public installer. Aegis, Eclipse and Index remain ideas. Test physical devices, external app rollback and signing before stable designation.

## Checks

Run node tests/data_check.js, node tests/standard.cjs, node tests/sync.cjs, node tests/access.mjs, node tests/updates.mjs and node tests/hub.cjs. The sync test uses controlled inputs, not a live third-party deployment. Verify the real Pages site and active cache after release. To revert, deploy the reviewed restore branch as a new commit preserving history.

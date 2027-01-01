# GameZone contributor guide

- Preserve archive/college-v1, the ten HTML documents, product IDs and gz.* storage keys. Never rewrite published history.
- Work on a feature branch. Review git diff, run TESTING.md and require green CI before publishing.
- Ship Arabic and English together. Test RTL and LTR with keyboard, 375 px, tablet and desktop.
- Use only approved public metadata. Keep tokens, logs, recordings, study material, backend IDs and builds out of this repository.
- Update js/registry.js for a project. Regenerate sw.js after any client edit. Legacy tools/make_pages.py would overwrite index.html and must not generate the hub.
- Preserve CHANGELOG.md and PROGRESS.md. Treat old evidence in docs as college history.

## Mandatory PWA release gate
Do not publish until the pre-rename upgrade test in Verify GameZone is green. Keep both scoped manifest identities and worker URLs unchanged. Never clear the user storage to deliver a release. Verify the old and current HTTPS paths after deployment. Record physical Android and iOS separately from emulation. See PWA-UPGRADE.md.
## WAS release and maintenance record
For every change update task state, achievements, open defects, test outcomes and remaining requirements in the repository. Update CHANGELOG when behavior changes. Update was-project.json with dated evidence and an accurate stage. Keep private manifests private. Only separately approved public fields may leave a private repository. Never include credentials, account data, study files, recordings or private URLs. Push authorized changes to GitHub, check CI and confirm the actual result in WAS Center. Document unavailable checks or blocked publication. Never mark work complete based on a commit alone. Keep enhancement ideas in the backlog. After verified user acceptance, limit maintenance to fixes, security, compatibility and monitoring unless requested.

## WAS access and reporting
Require Atlas Smart Reporting, Admin & Permissions, Product Publishing, Installation and Diagnostics. Default to private. Never grant publication through a version bump, Pulse or CI. Test owner and user isolation, per-section categories, opt-in attachments, PWA upgrade and data preservation. No personal data in public artifacts.

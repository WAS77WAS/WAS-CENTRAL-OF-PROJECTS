# GameZone contributor guide

- Preserve archive/college-v1, the ten HTML documents, product IDs and gz.* storage keys. Never rewrite published history.
- Work on a feature branch. Review git diff, run TESTING.md and require green CI before publishing.
- Ship Arabic and English together. Test RTL and LTR with keyboard, 375 px, tablet and desktop.
- Use only approved public metadata. Keep tokens, logs, recordings, study material, backend IDs and builds out of this repository.
- Update js/registry.js for a project. Regenerate sw.js after any client edit. Legacy tools/make_pages.py would overwrite index.html and must not generate the hub.
- Preserve CHANGELOG.md and PROGRESS.md. Treat old evidence in docs as college history.

## Mandatory PWA release gate
Do not publish until the pre-rename upgrade test in Verify GameZone is green. Keep both scoped manifest identities and worker URLs unchanged. Never clear the user storage to deliver a release. Verify the old and current HTTPS paths after deployment. Record physical Android and iOS separately from emulation. See PWA-UPGRADE.md.

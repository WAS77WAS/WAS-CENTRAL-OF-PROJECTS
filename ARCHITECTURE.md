# GameZone architecture

The original HTML documents load the same data, comparison engine, UI and storage helpers. On index.html the hub module decorates GZ.pages.index before app.js starts. ?gaming leaves the original home module intact. ?q uses its grouped product results and adds projects and services. ?project=ID and ?view=SECTION are directly shareable under the project subpath.

| Boundary | Responsibility | Failure behavior |
|---|---|---|
| js/registry.js | Reviewed bilingual project content and public entry points | Independent of all external APIs |
| js/pages/hub.js | Navigation, settings, support links and optional feed refresh | Uses js/releases.js snapshot |
| sw.js | Hash-versioned static application shell, visited product images | Default lifecycle waits for active tabs. No API, cookie or installer caching |
| api/v1/manifest.json | Public metadata only | Last bundled snapshot remains visible, no silent installation |
| server/worker.mjs + D1 | Optional identity, private tickets, preferences and admin review | Disabled by default. Returns errors on missing configuration |
| tools/update-client.mjs | Optional Node client, resumable staging, host activation contract | Fail closed for invalid assets. Local apps do not depend on the hub |

Use an isolated HTTPS origin for authenticated deployment. Serve the static frontend there and route /services/* to the worker. Keep the public Pages address as the guest entry. Do not share session cookies across domains.

## Optional service setup

Apply server/schema.sql to a dedicated D1 database bound as DB. Configure ORIGIN as the exact HTTPS origin without trailing slash, ADMIN_ID as a numeric GitHub user ID string, CLIENT_ID for an OAuth app with no scopes, CLIENT_SECRET as a Worker secret. Register ORIGIN/services/callback. Enable GZ.accountsEnabled only on this deployment and rebuild the worker cache. Test login and logout with separate admin and ordinary identities. Configure retention and rate limits before opening access.
